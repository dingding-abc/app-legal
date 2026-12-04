#!/usr/bin/env node
// Prepend a published App Store release entry to assets/releases/<app>.js from an App Store Connect whatsNew JSON file.
// Usage:
//   node scripts/add-release.cjs --app alignerdiary --version 2026.1.3.0 --date 2026-12-10 --notes path/to/notes.json
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const apps = require('../assets/app-catalog.js');
const { supported } = require('../assets/aligner-languages.js');

const localeAliases = Object.freeze({
  ar: ['ar', 'ar-SA'],
  de: ['de', 'de-DE'],
  en: ['en', 'en-US', 'en-GB'],
  es: ['es', 'es-ES', 'es-MX'],
  fr: ['fr', 'fr-FR', 'fr-CA'],
  it: ['it', 'it-IT'],
  ja: ['ja', 'ja-JP'],
  ko: ['ko', 'ko-KR'],
  pt: ['pt', 'pt-BR', 'pt-PT'],
  'zh-Hans': ['zh-Hans', 'zh-CN'],
  'zh-Hant': ['zh-Hant', 'zh-TW', 'zh-HK'],
});

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) continue;
    const key = arg.slice(2);
    const value = argv[i + 1];
    if (!value || value.startsWith('--')) throw Error(`Missing value for --${key}`);
    out[key] = value;
    i++;
  }
  return out;
}

function parseWhatsNew(rawText) {
  const normalized = String(rawText || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return { items: [], footnote: null };
  const paragraphs = normalized.split(/\n{2,}/).map(part => part.trim()).filter(Boolean);
  const firstLines = paragraphs[0]
    .split('\n')
    .map(line => line.trim().replace(/^[•·\-*]\s+/, '').trim())
    .filter(Boolean);
  const trailing = paragraphs.slice(1).map(part => part.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).join('\n');
  return { items: firstLines, footnote: trailing || null };
}

function serializeReleases(appId, storeId, entries) {
  const header = [
    `/* Published App Store release notes for ${appId} (storeId ${storeId}).`,
    ` * Rule: Only add an entry when a version is actually live on the App Store,`,
    ` * and keep each locale's \`notes\` identical to App Store Connect "What's New".`,
    ` * Never include TestFlight-only builds.`,
    ` */`,
  ].join('\n');
  return `${header}\nmodule.exports = Object.freeze(${JSON.stringify(entries, null, 2)});\n`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const { app, version, date, notes: notesPath } = args;
  if (!app || !version || !date || !notesPath) {
    throw Error('Usage: node scripts/add-release.cjs --app <id> --version <ver> --date <YYYY-MM-DD> --notes <notes.json>');
  }
  const appMeta = apps[app];
  if (!appMeta) throw Error(`Unknown app: ${app}`);
  if (appMeta.status === 'testing') {
    throw Error(`Refused: "${app}" is still in testing. Only published App Store releases can be added.`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error(`Invalid date (expected YYYY-MM-DD): ${date}`);
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw Error(`Invalid calendar date: ${date}`);
  }

  const rawNotes = JSON.parse(fs.readFileSync(path.resolve(notesPath), 'utf8'));
  const notes = {};
  const footnote = {};
  let hasFootnote = false;

  for (const locale of supported) {
    const key = localeAliases[locale].find(candidate => typeof rawNotes[candidate] === 'string' && rawNotes[candidate].trim());
    if (!key) throw Error(`Missing locale "${locale}" in ${notesPath}`);
    const parsed = parseWhatsNew(rawNotes[key]);
    if (parsed.items.length === 0) throw Error(`Empty release notes for "${locale}" in ${notesPath}`);
    notes[locale] = parsed.items;
    if (parsed.footnote) {
      footnote[locale] = parsed.footnote;
      hasFootnote = true;
    }
  }
  if (hasFootnote) {
    for (const locale of supported) {
      if (!footnote[locale]) throw Error(`Footnote present in some locales but missing for "${locale}"`);
    }
  }

  const targetFile = path.join(root, 'assets', 'releases', `${app}.js`);
  const existing = fs.existsSync(targetFile) ? [...require(targetFile)] : [];
  if (existing.some(entry => entry.version === version)) {
    throw Error(`Version "${version}" already exists in assets/releases/${app}.js`);
  }
  if (existing.length > 0 && date < existing[0].date) {
    throw Error(`Release date ${date} is older than current latest release ${existing[0].version} (${existing[0].date})`);
  }

  const nextEntry = hasFootnote ? { version, date, notes, footnote } : { version, date, notes };
  const updated = [nextEntry, ...existing];
  fs.mkdirSync(path.dirname(targetFile), { recursive: true });
  fs.writeFileSync(targetFile, serializeReleases(app, appMeta.storeId, updated), 'utf8');
  console.log(`Added ${app} ${version} (${date}) to assets/releases/${app}.js (${updated.length} total releases).`);
  console.log('Next: run `node scripts/build-site.cjs && node scripts/check-site.cjs && node scripts/update-fonts.cjs --check`');
}

main();
