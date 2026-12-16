#!/usr/bin/env node
// No package dependencies: checks generated pages, local references and key content invariants.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const config = require('../assets/site-config.js');
const apps = require('../assets/app-catalog.js');
const { messages, supported } = require('../assets/i18n.js');
const aligner = require('../assets/aligner-languages.js');
const homeCopy = require('../assets/home-copy.js');
const alignerBodies = require('../assets/locales/alignerdiary.js');
const alignerReleases = require('../assets/releases/alignerdiary.js');
const kinsanoteBodies = require('../assets/locales/kinsanote.js');
const miaomiaojizhangBodies = require('../assets/locales/miaomiaojizhang.js');
const pitchsubBodies = require('../assets/locales/pitchsub.js');
const modernAppChecks = {
  alignerdiary: { bodies: alignerBodies, releases: alignerReleases, date: '2026-12-04', fallbackName: 'AlignerDiary' },
  kinsanote: { bodies: kinsanoteBodies, releases: null, date: '2026-11-28', fallbackName: 'Sanote' },
  miaomiaojizhang: { bodies: miaomiaojizhangBodies, releases: null, date: '2026-12-16', fallbackName: 'Swiftally' },
  pitchsub: { bodies: pitchsubBodies, releases: null, date: '2026-12-07', fallbackName: 'PitchSub' },
};
// Independent approved scope: the registry and generator cannot validate each other.
const expectedAligner = ['ar', 'de', 'en', 'es', 'fr', 'it', 'ja', 'ko', 'pt', 'zh-Hans', 'zh-Hant'];
const localeStorefront = Object.freeze({
  ar: 'sa', de: 'de', en: 'us', es: 'es', fr: 'fr', it: 'it', ja: 'jp', ko: 'kr', pt: 'br', 'zh-Hans': 'cn', 'zh-Hant': 'tw',
});
const legacyLanguages = ['en', 'zh-Hans', 'ja'];
const kinds = ['privacy', 'terms', 'support'];
const usesFullLanguageMenu = base => base === 'index' || base.startsWith('apps/alignerdiary/') || base.startsWith('apps/kinsanote/') || base.startsWith('apps/miaomiaojizhang/') || base.startsWith('apps/pitchsub/');
const localesFor = base => usesFullLanguageMenu(base) ? expectedAligner : supported;
const copyFor = (base, lang) => usesFullLanguageMenu(base) ? aligner.messages[lang] : messages[lang];
const bodyOf = html => html.match(/<!-- article-body:start -->([\s\S]*?)<!-- article-body:end -->/)?.[1]?.trim();
const decode = text => text.replace(/&(?:amp|quot|lt|gt|apos|#39|#x([0-9a-f]+)|#([0-9]+));/gi, (entity, hex, decimal) => hex || decimal ? String.fromCodePoint(parseInt(hex || decimal, hex ? 16 : 10)) : ({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&apos;':"'",'&#39;':"'"}[entity.toLowerCase()] || entity));
const visible = html => decode(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
function checkVersionedAssets(html, relative) {
  const resources = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map(m => new URL(m[1], 'https://example.test/' + relative));
  const pairedAssets = ['assets/style.css', 'assets/site-language.js'];
  if (relative.startsWith('index')) pairedAssets.push('assets/home.css', 'assets/alignerdiary-icon.webp', 'assets/kinsanote-icon.webp', 'assets/miaomiaojizhang-icon.webp', 'assets/pitchsub-icon.webp');
  for (const asset of pairedAssets) {
    const matches = resources.filter(url => url.pathname === '/' + asset);
    assert(matches.length === 1, relative + ': missing/duplicate paired asset ' + asset);
    const digest = createHash('sha256').update(fs.readFileSync(path.join(root, asset))).digest('hex').slice(0, 12);
    assert(matches[0].searchParams.get('v') === digest, relative + ': asset version hash mismatch ' + asset);
  }
}
function checkLanguageMenu(html, relative, lang, ui) {
  const menu = html.match(/<details\b[^>]*data-language-menu[^>]*>([\s\S]*?)<\/details>/);
  assert(Boolean(menu), relative + ': native static language details missing');
  assert(!/\bopen(?:\s|=|>)/.test(menu[0].slice(0, menu[0].indexOf('>') + 1)), relative + ': language menu should start closed');
  const summary = menu[1].match(/<summary\b[^>]*data-language-summary[^>]*>([\s\S]*?)<\/summary>/);
  assert(Boolean(summary) && visible(summary[1]).includes(ui.languageLabel) && visible(summary[1]).includes(aligner.labels[lang]), relative + ': language summary needs localized Language and current autonym');
  if (lang !== 'en') assert(visible(summary[1]).includes('Language'), relative + ': non-English summary needs / Language cue');
  assert(count(menu[1], /data-language-link\b/g) === 11, relative + ': static language menu incomplete');
  const menuAnchors = [...menu[1].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  for (const m of menuAnchors) {
    const a = attrs(m[1]); const id = a['data-language'];
    assert(visible(m[2]) === aligner.labels[id], relative + ': autonym mismatch ' + id);
    assert(a.dir === (id === 'ar' ? 'rtl' : 'ltr'), relative + ': language autonym direction ' + id);
    assert(!Object.hasOwn(a, 'onclick') && !Object.hasOwn(a, 'tabindex'), relative + ': static links should retain native navigation/focus');
  }
  return menu;
}
function canonicalBody(html) {
  return decode(html).replace(/<\/?bdi\b[^>]*>/g, '').replace(/<([a-z][\w-]*)\b([^>]*)>/gi, (_, tag, attr) => '<' + tag.toLowerCase() + (tag === 'a' ? ' href="' + (attrs(attr).href || '') + '"' : '') + '>').replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
}
function checkContacts(html, relative, rtl) {
  const emails = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter(m => Object.hasOwn(attrs(m[1]), 'data-contact-email') || /mailto:/.test(attrs(m[1]).href || ''));
  assert(emails.length > 0, relative + ': no contact address');
  for (const m of emails) {
    const a = attrs(m[1]);
    assert(/\bdata-contact-email(?:\s|=|$)/.test(m[1]), relative + ': contact marker missing');
    assert(visible(m[2]) === config.contactEmail, relative + ': visible contact text drift');
    assert(a.href === 'mailto:' + config.contactEmail, relative + ': mailto drift');
    if (rtl) assert(a.dir === 'ltr' || /<bdi\b[^>]*dir="ltr"/.test(m[2]), relative + ': RTL email missing LTR isolation');
  }
  const addresses = visible(html).match(/[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  assert(addresses.length > 0 && addresses.every(email => email === config.contactEmail), relative + ': stray visible email');
}

const basePages = [
  'index',
  'apps/kinsanote/privacy', 'apps/kinsanote/terms', 'apps/kinsanote/support',
  'apps/miaomiaojizhang/privacy', 'apps/miaomiaojizhang/terms', 'apps/miaomiaojizhang/support',
  'apps/pitchsub/privacy', 'apps/pitchsub/terms', 'apps/pitchsub/support',
  'apps/alignerdiary/privacy', 'apps/alignerdiary/terms', 'apps/alignerdiary/support', 'apps/alignerdiary/changelog',
  'apps/_template/privacy', 'apps/_template/terms', 'apps/_template/support',
];
let checks = 0;
function assert(value, message) { checks++; if (!value) throw Error(message); }
function fileFor(base, lang) { return `${base}${lang === 'en' ? '' : `.${lang}`}.html`; }
function count(text, pattern) { return [...text.matchAll(pattern)].length; }
function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map((match) => [match[1], match[2] ?? ""]));
}
function checkResource(file, value) {
  if (!value || /^(?:https?:|mailto:|tel:|data:)/.test(value)) return;
  assert(!/^(?:[\/\\]|javascript:)/i.test(value), path.relative(root, file) + ': non-relative local resource ' + value);
  for (const prefix of ['/', '/repository-prefix/']) {
    const url = new URL(value, 'https://example.test' + prefix + path.relative(root, file).split(path.sep).join('/'));
    assert(url.pathname.startsWith(prefix), path.relative(root, file) + ': resource escapes hosted prefix ' + value);
  }
  const url = new URL(value, 'https://example.test/' + path.relative(root, file).split(path.sep).join('/'));
  const fragment = decodeURIComponent(url.hash.slice(1));
  const resolved = path.join(root, decodeURIComponent(url.pathname.slice(1)));
  assert(fs.existsSync(resolved), `${path.relative(root, file)}: missing ${value}`);
  if (fragment) {
    const content = fs.readFileSync(resolved, 'utf8');
    assert(content.includes(`id="${fragment}"`), `${path.relative(root, file)}: missing anchor ${value}`);
  }
}
assert(JSON.stringify(supported) === JSON.stringify(legacyLanguages), 'Templates must remain three languages');
assert(JSON.stringify(aligner.supported) === JSON.stringify(expectedAligner), 'modern apps: expected exact approved eleven locales');
for (const [appId, spec] of Object.entries(modernAppChecks)) {
  assert(JSON.stringify(Object.keys(spec.bodies).sort()) === JSON.stringify(expectedAligner), `${appId}: body source locale set mismatch`);
  assert(apps[appId].policyUpdated === spec.date, `${appId}: approved policy date must be ${spec.date}`);
  for (const lang of expectedAligner) {
    assert(Boolean(aligner.labels[lang]?.trim()), `${appId}: missing autonym ${lang}`);
    const copy = aligner.messages[lang];
    assert(Boolean(copy?.title && copy?.ui && copy?.page), `${appId}: incomplete chrome ${lang}`);
    for (const key of ['skip', 'brandHome', 'languageLabel', 'navDocs', 'privacyShort', 'termsShort', 'supportShort', 'changelogShort', 'latestRelease', 'changelogIntro', 'changelogContact', 'allApps', 'lastUpdated', 'footer']) assert(typeof copy.ui[key] === 'string' && copy.ui[key].trim(), `${appId}: missing UI ${lang}/${key}`);
    assert(copy.page.changelog?.length === 2 && copy.page.changelog.every(Boolean), `${appId}: missing page metadata ${lang}/changelog`);
    for (const kind of kinds) {
      const body = spec.bodies[lang]?.[kind];
      assert(typeof body === 'string' && body.trim(), `${appId}: missing body ${lang}/${kind}`);
      assert(copy.page[kind]?.length === 2 && copy.page[kind].every(Boolean), `${appId}: missing page metadata ${lang}/${kind}`);
      assert(!body.includes(config.contactEmail), `${appId}: body duplicates maintained contact address ${lang}/${kind}`);
      assert(!/YOUR_EMAIL|LAST_UPDATED|APP_NAME/.test(body), `${appId}: template token in body source ${lang}/${kind}`);
      if (lang !== 'en') assert(visible(body) !== visible(spec.bodies.en[kind]), `${appId}: English fallback body ${lang}/${kind}`);
      const scriptPattern = { ar: /[\u0600-\u06ff]/, ja: /[\u3040-\u30ff]/, ko: /[\uac00-\ud7af]/, 'zh-Hans': /[\u3400-\u9fff]/, 'zh-Hant': /[\u3400-\u9fff]/ }[lang];
      if (scriptPattern) assert(scriptPattern.test(visible(body)), `${appId}: missing native script ${lang}/${kind}`);
    }
  }
  const releaseFilePath = path.join(root, 'assets', 'releases', `${appId}.js`);
  if (apps[appId].status === 'testing') {
    assert(!fs.existsSync(releaseFilePath) && !spec.releases, `${appId}: testing app must not publish release notes`);
  } else if (spec.releases) {
    assert(Array.isArray(spec.releases) && spec.releases.length > 0, `${appId}: releases list must be non-empty`);
    const seenVersions = new Set();
    let prevDate = null;
    for (const entry of spec.releases) {
      assert(typeof entry.version === 'string' && entry.version.trim() && !seenVersions.has(entry.version), `${appId}: invalid or duplicate release version ${entry.version}`);
      seenVersions.add(entry.version);
      assert(typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date), `${appId}: invalid release date ${entry.version}`);
      if (prevDate) assert(entry.date <= prevDate, `${appId}: release dates must be sorted newest-first (${entry.date} > ${prevDate})`);
      prevDate = entry.date;
      for (const lang of expectedAligner) {
        const items = entry.notes?.[lang];
        assert(Array.isArray(items) && items.length > 0 && items.every(s => typeof s === 'string' && s.trim()), `${appId}: missing release notes ${entry.version}/${lang}`);
        const combined = items.join(' ') + (entry.footnote?.[lang] ? ' ' + entry.footnote[lang] : '');
        assert(!/YOUR_EMAIL|LAST_UPDATED|APP_NAME/.test(combined), `${appId}: template token in release notes ${entry.version}/${lang}`);
        assert(!/ZHIYIN\s+DING|\bDante\b/i.test(combined), `${appId}: personal name in release notes ${entry.version}/${lang}`);
        const scriptPattern = { ar: /[\u0600-\u06ff]/, ja: /[\u3040-\u30ff]/, ko: /[\uac00-\ud7af]/, 'zh-Hans': /[\u3400-\u9fff]/, 'zh-Hant': /[\u3400-\u9fff]/ }[lang];
        if (scriptPattern) assert(scriptPattern.test(combined), `${appId}: missing native script in release notes ${entry.version}/${lang}`);
      }
    }
  }
  const bodyModuleSource = fs.readFileSync(path.join(root, `assets/locales/${appId}.js`), 'utf8');
  assert(!/\brequire\s*\(|^\s*import\s/m.test(bodyModuleSource), `${appId}: single body source must not import compatibility modules or create a cycle`);
  for (const lang of ['zh-Hans', 'ja']) {
    const legacy = require('../assets/locales/' + lang + '.js')[appId];
    for (const kind of kinds) assert(legacy?.[kind] === spec.bodies[lang][kind], `${appId}: compatibility module result differs from authority ${lang}/${kind}`);
  }
}
const expectedFiles = basePages.flatMap(base => localesFor(base).map(lang => fileFor(base, lang))).sort();
const actualFiles = fs.readdirSync(root).filter(f => f.endsWith('.html')).concat(fs.readdirSync(path.join(root, 'apps')).flatMap(app => fs.readdirSync(path.join(root, 'apps', app)).filter(f => f.endsWith('.html')).map(f => 'apps/' + app + '/' + f))).sort();
assert(expectedFiles.length === 163 && JSON.stringify(actualFiles) === JSON.stringify(expectedFiles), 'static output: expected exact 163 pages (44 AlignerDiary + 33 Kinsanote + 33 Miaomiaojizhang + 33 PitchSub + 9 template + 11 home)');
for (const [id, app] of Object.entries(apps)) {
  for (const language of supported) {
    const listing = app.locales[language];
    assert(Boolean(listing?.name?.trim()), `${id}: missing ${language} store name`);
    if(app.status === 'testing'){assert(!listing.storeURL, `${id}: testing app must not invent a download URL`);continue;}
    const url = new URL(listing.storeURL);
    assert(url.protocol === 'https:' && url.hostname === 'apps.apple.com' && url.pathname.endsWith(`/id${app.storeId}`), `${id}: incorrect ${language} App Store destination`);
  }
}
for (const base of basePages) {
  const home = base === 'index';
  const template = base.startsWith('apps/_template/');
  const modernAppId = base.startsWith('apps/alignerdiary/') ? 'alignerdiary' : base.startsWith('apps/kinsanote/') ? 'kinsanote' : base.startsWith('apps/miaomiaojizhang/') ? 'miaomiaojizhang' : base.startsWith('apps/pitchsub/') ? 'pitchsub' : null;
  const app = Boolean(modernAppId);
  const kind = home ? 'home' : base.split('/').at(-1);
  const english = fs.readFileSync(path.join(root, fileFor(base, 'en')), 'utf8');
  const expectedSections = home ? 0 : count(english, /<h2\b/g);
  const expectedParagraphs = home ? 0 : count(english.match(/<!-- article-body:start -->([\s\S]*?)<!-- article-body:end -->/)?.[1] || '', /<p\b/g);
  for (const lang of localesFor(base)) {
    const copy = copyFor(base, lang);
    const relative = fileFor(base, lang);
    const file = path.join(root, relative);
    const html = fs.readFileSync(file, 'utf8');
    const documentAttrs = attrs(html.match(/<html\b[^>]*>/)?.[0] || '');
    assert(documentAttrs.lang === lang, relative + ': wrong document language');
    if (home || app) assert(documentAttrs.dir === (lang === 'ar' ? 'rtl' : 'ltr'), relative + ': wrong document direction');
    assert(count(html, /<h1\b/g) === 1, `${relative}: expected one h1`);
    assert(html.includes('class="skip-link" href="#main-content"'), `${relative}: skip link missing`);
    assert(html.includes('id="main-content"'), `${relative}: main target missing`);
    assert(html.includes('<meta name="description" content="'), `${relative}: description missing`);
    assert(html.includes('<title>') && html.includes('</title>'), `${relative}: title missing`);
    assert(!html.includes('{{EMAIL}}'), `${relative}: email placeholder leaked`);
    if (!home) assert(visible(html).includes(copy.ui.footer), `${relative}: anonymous footer mismatch`);
    const languageLinks = [...html.matchAll(/<a\b[^>]*data-language-link[^>]*>/g)].map((match) => attrs(match[0]));
    assert(languageLinks.length === localesFor(base).length, `${relative}: incorrect language link count`);
    for (const targetLang of localesFor(base)) {
      const link = languageLinks.find((item) => item['data-language'] === targetLang);
      assert(Boolean(link), `${relative}: missing ${targetLang} language link`);
      const explicitEnglish = targetLang === 'en' && home;
      const expected = `./${fileFor(path.basename(base), targetLang)}${explicitEnglish ? '?lang=en' : ''}`;
      assert(link.href === expected, `${relative}: ${targetLang} points to ${link.href}, expected ${expected}`);
      assert(link.hreflang === targetLang && link.lang === targetLang, `${relative}: language link labels mismatch`);
      assert((link['aria-current'] === 'page') === (targetLang === lang), `${relative}: active language mismatch`);
    }
    for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) checkResource(file, match[1]);
    assert(!/typefaces\.css|\.woff2\b/i.test(html), relative + ': unexpected webfont reference');
    if (home) {
      checkVersionedAssets(html, relative);
      checkLanguageMenu(html, relative, lang, copy.ui);
      assert(visible(html.match(/<h1>([^<]+)<\/h1>/)?.[1] || '') === copy.title, relative + ': localized homepage title missing');
      assert(!/apps\/_template\/|\b(?:home-intro|app-art|document-number|diary-illustration|smart-collection)\b/.test(html), relative + ': legacy decoration or template exposed');
      checkContacts(html, relative, lang === 'ar');
      assert(count(html, /href="mailto:/g) === 1, relative + ': expected one homepage contact');
      const fbUrl = new URL(config.facebookURL);
      assert(fbUrl.protocol === 'https:' && fbUrl.hostname === 'www.facebook.com', 'site-config: invalid facebookURL');
      const fbLinks = [...html.matchAll(/<a\b([^>]*data-social="facebook"[^>]*)>([\s\S]*?)<\/a>/g)];
      assert(fbLinks.length === 1 && attrs(fbLinks[0][1]).href === config.facebookURL && visible(fbLinks[0][2]) === 'Facebook', relative + ': homepage Facebook link missing or mismatched');
      assert(visible(html).includes(homeCopy[lang]?.contact), relative + ': contact label missing');
      assert(visible(html).includes(homeCopy[lang]?.subtitle), relative + ': homepage subtitle missing');
      const sections = [...html.matchAll(/<section class="home-app(\s+home-app--featured)?" aria-labelledby="([^"]+)">([\s\S]*?)<\/section>/g)];
      assert(sections.length === 4 && sections[0][2] === 'alignerdiary' && sections[1][2] === 'kinsanote' && sections[2][2] === 'miaomiaojizhang' && sections[3][2] === 'pitchsub', relative + ': wrong app order or list size');
      for (const [, featuredClass, id, section] of sections) {
        const isAligner = id === 'alignerdiary';
        const isLive = apps[id].status !== 'testing' && Boolean(apps[id].storeId);
        assert(Boolean(featuredClass) === isLive, relative + ': featured card state mismatch for ' + id);
        const listing = apps[id].locales[lang];
        const name = listing?.name || (isAligner ? 'AlignerDiary' : apps[id].locales.en.name);
        const nameLanguage = isAligner ? (listing ? lang : 'en') : (lang === 'zh-Hans' ? 'zh-Hans' : 'en');
        const heading = section.match(/<h2 id="([^"]+)"><bdi lang="([^"]+)">([\s\S]*?)<\/bdi><\/h2>/);
        assert(heading?.[1] === id && heading[2] === nameLanguage && visible(heading[3]) === name, relative + ': app identity drift for ' + id);
        const summary = section.match(/<p class="home-app-summary">([\s\S]*?)<\/p>/);
        assert(summary && visible(summary[1]) === homeCopy[lang].taglines[id], relative + ': app summary drift for ' + id);
        const icon = attrs(section.match(/<img\b[^>]*>/)?.[0] || '');
        assert(icon.src?.startsWith(`./assets/${id}-icon.webp?v=`) && icon.alt === '' && icon.width === '56' && icon.height === '56', relative + ': missing or incorrect decorative app icon for ' + id);
        const docLanguage = lang;
        const hasChangelog = isLive && Boolean(modernAppChecks[id]?.releases);
        const cardPages = hasChangelog ? [...kinds, 'changelog'] : kinds;
        const links = [...section.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
        assert(links.length === cardPages.length + (isLive ? 1 : 0), relative + ': wrong link count for ' + id);
        for (const [index, page] of cardPages.entries()) {
          const a = attrs(links[index][1]);
          assert(a.href === './apps/' + id + '/' + fileFor(page, docLanguage), relative + ': wrong ' + id + ' ' + page + ' destination');
          assert(a.hreflang === docLanguage && visible(links[index][2]) === copy.ui[page + 'Short'], relative + ': wrong ' + id + ' ' + page + ' label or language');
        }
        if (isLive) {
          const storeAnchor = attrs(links[cardPages.length][1]);
          const expectedStoreURL = `https://apps.apple.com/${localeStorefront[lang]}/app/id${apps[id].storeId}`;
          assert(storeAnchor.href === expectedStoreURL, relative + ': store URL mismatch');
          assert(storeAnchor['data-store-id'] === apps[id].storeId, relative + ': missing data-store-id for ' + id);
          const liveBadge = section.match(/<span class="home-app-status home-app-status--live">([\s\S]*?)<\/span>/);
          assert(liveBadge && visible(liveBadge[1]) === homeCopy[lang].available, relative + ': live status badge drift for ' + id);
        } else {
          const notePattern = new RegExp(`<p class="home-app-note" id="${id}-note">([\\s\\S]*?)</p>`);
          const note = section.match(notePattern);
          const expected = homeCopy[lang].testing;
          assert(note && visible(note[1]) === expected && section.includes(`aria-describedby="${id}-note"`), relative + ': testing status is missing or unassociated');
        }
      }
    } else {
      assert(count(html, /<h2\b/g) === expectedSections, `${relative}: section count drift`);
      const body = html.match(/<!-- article-body:start -->([\s\S]*?)<!-- article-body:end -->/)?.[1] || '';
      if (!app) assert(count(body, /<p\b/g) === expectedParagraphs, `${relative}: paragraph count drift`);
      const homeHref = '../../' + fileFor('index', lang) + (!template && lang === 'en' ? '?lang=en' : '');
      assert(count(html, /<a\b[^>]*href="\.\.\/\.\.\/index[^\"]*"/g) === 2 && html.split('href="' + homeHref + '"').length === 3, relative + ': home or breadcrumb link loses language');
      const docHref = page => './' + fileFor(page, lang);
      const hasChangelog = Boolean(modernAppId) && apps[modernAppId].status !== 'testing' && Boolean(modernAppChecks[modernAppId]?.releases);
      const navPages = hasChangelog ? [...kinds, 'changelog'] : kinds;
      const navs = [...html.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/g)].filter(m => navPages.every(page => m[1].includes('href="' + docHref(page) + '"')));
      assert(navs.length === 1, relative + ': document navigation missing or duplicated');
      const nav = navs[0][1];
      assert(count(nav, /<a\b/g) === navPages.length, `${relative}: unexpected document nav link count`);
      assert(count(nav, /aria-current="page"/g) === 1, `${relative}: document nav active state`);
      for (const page of navPages) {
        assert(nav.includes(docHref(page)), `${relative}: ${page} nav loses language`);
      }
      if (template) {
        assert(!html.includes(config.contactEmail), `${relative}: real contact used in template`);
        const tokens = kind === 'privacy'
          ? ['APP_NAME', 'LAST_UPDATED', 'YOUR_EMAIL', 'DATA_COLLECTION_TEXT', 'ICLOUD_TEXT', 'PURCHASE_TEXT', 'ANALYTICS_TEXT', 'DATA_CONTROL_TEXT']
          : kind === 'terms' ? ['APP_NAME', 'LAST_UPDATED', 'YOUR_EMAIL', 'APP_PURPOSE'] : ['APP_NAME', 'YOUR_EMAIL'];
        for (const token of tokens) assert(html.includes(token), `${relative}: lost ${token}`);
        assert(!html.includes('AlignerDiary'), `${relative}: concrete app leaked into template`);
      }
      if (app) {
        const spec = modernAppChecks[modernAppId];
        checkVersionedAssets(html, relative);
        const appName = apps[modernAppId].locales[lang]?.name || spec.fallbackName;
        const badge = [...html.matchAll(/<span\b([^>]*)>([\s\S]*?)<\/span>/g)].find(m => attrs(m[1]).class === 'badge');
        assert(badge && visible(badge[2]) === appName, relative + ': full app name missing');
        assert(!/YOUR_EMAIL|LAST_UPDATED|APP_NAME/.test(html), relative + ': template token in public document');
        const h1 = visible(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '');
        assert(h1 === copy.page[kind][0], relative + ': localized document heading mismatch');
        const title = visible(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '');
        assert(title === copy.page[kind][0] + ' · ' + appName, relative + ': localized title mismatch');
        const description = attrs(html.match(/<meta\b[^>]*name="description"[^>]*>/)?.[0] || '').content;
        assert(decode(description || '') === copy.page[kind][0] + ' · ' + appName, relative + ': description metadata mismatch');
        const meta = [...html.matchAll(/<div\b([^>]*)>([\s\S]*?)<\/div>/g)].filter(m => (attrs(m[1]).class || '').split(/\s+/).includes('meta'));
        assert(meta.length === 1, relative + ': expected one .meta date');
        const expectedDate = kind === 'changelog' ? spec.releases[0].date : spec.date;
        const times = [...meta[0][2].matchAll(/<time\b([^>]*)>([\s\S]*?)<\/time>/g)];
        assert(times.length === 1 && attrs(times[0][1]).datetime === expectedDate, relative + ': wrong approved datetime');
        const date = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang, {year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(expectedDate + 'T00:00:00Z'));
        assert(visible(times[0][2]) === date, relative + ': visible policy date drift');
        assert(visible(meta[0][2]) === copy.ui.lastUpdated.replace('{date}', date), relative + ': policy date label drift');
        checkContacts(html, relative, lang === 'ar');
        const contacts = [...body.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].filter(m => (attrs(m[1]).class || '').split(/\s+/).includes('contact-line'));
        assert(contacts.length === 1 && contacts[0][2].includes('data-contact-email'), relative + ': contact must have one independent paragraph');
        if (kind === 'changelog') {
          assert(Boolean(spec.releases) && apps[modernAppId].status !== 'testing', relative + ': changelog only allowed for published apps with release data');
          assert(!/ZHIYIN\s+DING|\bDante\b/i.test(visible(html)), relative + ': personal name exposed in changelog');
          const releaseItems = [...body.matchAll(/<li class="release-entry(\s+release-entry--latest)?">([\s\S]*?)<\/li>(?=\s*(?:<li class="release-entry|\s*<\/ol>))/g)];
          assert(releaseItems.length === spec.releases.length, relative + ': release entry count mismatch');
          const visibleBody = visible(body);
          for (const [index, entry] of spec.releases.entries()) {
            const [, latestFlag, itemHtml] = releaseItems[index];
            assert(Boolean(latestFlag) === (index === 0), relative + ': latest release class mismatch for ' + entry.version);
            const heading = itemHtml.match(/<h2 class="release-version"><bdi dir="ltr">([\s\S]*?)<\/bdi>([\s\S]*?)<\/h2>/);
            assert(heading && visible(heading[1]) === entry.version, relative + ': release version heading mismatch ' + entry.version);
            if (index === 0) assert(visible(heading[2]).includes(copy.ui.latestRelease), relative + ': latest release badge missing');
            const rTime = itemHtml.match(/<time class="release-date" datetime="([^"]+)">([\s\S]*?)<\/time>/);
            assert(rTime && rTime[1] === entry.date, relative + ': release date mismatch ' + entry.version);
            for (const line of entry.notes[lang]) assert(visibleBody.includes(line), relative + ': missing release note line in ' + entry.version);
            if (entry.footnote?.[lang]) assert(visibleBody.includes(entry.footnote[lang]), relative + ': missing release footnote in ' + entry.version);
          }
        } else {
          const expectedBody = spec.bodies[lang][kind].replaceAll('{{EMAIL}}', config.contactEmail).replace(/href="\.\/(privacy|terms|support)\.html"/g, (_, page) => 'href="./' + fileFor(page, lang) + '"');
          assert(canonicalBody(body) === canonicalBody(expectedBody), relative + ': body differs from single locale source');
          const structure = value => [...value.replace(/<\/?bdi\b[^>]*>/g, '').matchAll(/<\/?(?:h2|h3|p|ul|ol|li)\b[^>]*>/g)].map(m => m[0].replace(/\s[^>]*/, '>')).join('');
          assert(structure(body) === structure(spec.bodies.en[kind]), relative + ': localized body structure differs from English');
        }
        const menu = checkLanguageMenu(html, relative, lang, copy.ui);
        assert(/class="[^"]*\baligner-doc\b/.test(html.match(/<body\b[^>]*>/)?.[0] || ''), relative + ': scoped document class missing');
        assert(html.indexOf(menu[0]) < html.indexOf(navs[0][0]) && html.indexOf(menu[0]) < html.indexOf('<main'), relative + ': language entry must precede document navigation and article');
        const bannerMeta = html.match(/<meta\b[^>]*name="apple-itunes-app"[^>]*>/);
        const shouldHaveBanner = apps[modernAppId].status !== 'testing' && Boolean(apps[modernAppId].storeId);
        if (shouldHaveBanner) {
          assert(Boolean(bannerMeta) && attrs(bannerMeta[0]).content === `app-id=${apps[modernAppId].storeId}`, relative + ': missing or wrong apple-itunes-app meta');
        } else {
          assert(!bannerMeta, relative + ': testing app must not emit apple-itunes-app meta');
        }
      }
    }
  }
}
// Source-level guards supplement, rather than establish, actual browser geometry.
const css = fs.readFileSync(path.join(root, 'assets/style.css'), 'utf8');
const homeCss = fs.readFileSync(path.join(root, 'assets/home.css'), 'utf8');
assert(!/@font-face|\.woff2\b/i.test(css) && !/@font-face|\.woff2\b/i.test(homeCss), 'native font stack: stylesheets must not load webfonts');
for (const bg of ['bg-alignerdiary.svg', 'bg-kinsanote.svg', 'bg-miaomiaojizhang.svg', 'bg-pitchsub.svg']) {
  assert(fs.existsSync(path.join(root, 'assets', bg)), `home artwork missing: assets/${bg}`);
  assert(homeCss.includes(`./${bg}`), `home.css must reference ./${bg}`);
}
assert(/:is\(\.aligner-doc, \.home-page\) \.language-menu:not\(\[open\]\) > \.language-menu-panel\s*\{[^}]*display:\s*none/.test(css), 'language menu: closed panel must be hidden');
assert(/:is\(\.aligner-doc, \.home-page\) \.language-menu summary\s*\{[^}]*min-block-size:\s*44px/.test(css), 'language menu: summary target source must remain at least 44px');
assert(/:is\(\.aligner-doc, \.home-page\) \.language-menu-panel a\s*\{[^}]*min-block-size:\s*44px/.test(css), 'language menu: link target source must remain at least 44px');
assert(/:is\(\.aligner-doc, \.home-page\) \.language-menu-panel\s*\{[^}]*position:\s*absolute/.test(css), 'language menu: panel must not reflow article');
assert(/:is\(\.aligner-doc, \.home-page\) \.language-menu-panel\s*\{[^}]*overflow-y:\s*auto/.test(css), 'language menu: bounded panel needs scrolling to last item');

// Execute the actual preference script with links read from current static pages.
// This VM fixture omits browser layout, native details focus and rendering.
const script = fs.readFileSync(path.join(root, 'assets/site-language.js'), 'utf8');
function runLanguage(relative, saved, blocked = false, prefix = '/repository-prefix/', search = '', env = {}) {
  const html = fs.readFileSync(path.join(root, relative), 'utf8');
  const lang = attrs(html.match(/<html\b[^>]*>/)?.[0] || '').lang;
  const isHome = /^index(?:\.|$)/.test(relative);
  const usesMenu = html.includes('data-language-menu');
  const handlers = {};
  const documentHandlers = {};
  const windowHandlers = {};
  const links = [...html.matchAll(/<a\b([^>]*data-language-link[^>]*)>([\s\S]*?)<\/a>/g)].map(m => {
    const a = attrs(m[1]);
    return {
      dataset: { language: a['data-language'] },
      href: new URL(a.href, 'https://example.test' + prefix + relative).href,
      getAttribute(name) { return a[name] ?? null; },
      setAttribute(name, value) { a[name] = String(value); },
      removeAttribute(name) { delete a[name]; },
      addEventListener(event, callback) { if (event === 'click') handlers[a['data-language']] = callback; },
      closest(selector) { return selector === '[data-language-menu]' ? menu : null; },
    };
  });
  const storeLinks = [...html.matchAll(/<a\b([^>]*data-store-id[^>]*)>([\s\S]*?)<\/a>/g)].map(m => {
    const a = attrs(m[1]);
    return {
      dataset: { storeId: a['data-store-id'] },
      href: a.href,
      getAttribute(name) { return a[name] ?? null; },
      setAttribute(name, value) { a[name] = String(value); },
    };
  });
  let redirected = null;
  let stored = saved;
  const menuHandlers = {};
  let focusCalls = 0;
  const summary = { focus() { focusCalls++; }, getBoundingClientRect() { return { bottom: 100 }; }, getAttribute() { return null; }, setAttribute() {}, removeAttribute() {} };
  const menu = {
    open: false,
    style: { setProperty() {} },
    contains() { return false; },
    querySelector(selector) { return selector.includes('summary') ? summary : null; },
    querySelectorAll() { return links; },
    addEventListener(event, callback) { menuHandlers[event] = callback; },
    removeAttribute(name) { if (name === 'open') this.open = false; },
    setAttribute(name) { if (name === 'open') this.open = true; },
  };
  const storage = {
    getItem(key) {
      if (blocked === true) throw Error('storage read blocked');
      assert(key === 'app-legal-language', 'preference storage key drift');
      return stored;
    },
    setItem(key, value) {
      if (blocked) throw Error('storage write blocked');
      assert(key === 'app-legal-language', 'preference storage key drift');
      stored = value;
    },
  };
  const document = {
    documentElement: { lang, dir: lang === 'ar' ? 'rtl' : 'ltr' },
    body: { classList: { contains(value) { return isHome && value === 'home-page'; } } },
    querySelectorAll(selector) {
      if (selector.includes('data-store-id')) return storeLinks;
      return selector.includes('data-language-menu') ? (usesMenu ? [menu] : []) : links;
    },
    querySelector(selector) { return selector.includes('data-language-menu') && usesMenu ? menu : null; },
    addEventListener(event, callback) { documentHandlers[event] = callback; },
  };
  const context = {
    document,
    location: { pathname: prefix + relative, search, replace(value) { redirected = value; } },
    localStorage: storage,
    URL,
    window: { addEventListener(event, callback) { windowHandlers[event] = callback; } },
  };
  if (env.languages) context.navigator = { languages: env.languages, language: env.languages[0] };
  if (env.timeZone) context.Intl = { DateTimeFormat() { return { resolvedOptions() { return { timeZone: env.timeZone }; } }; } };
  vm.runInNewContext(script, context);
  return { redirected, handlers, storeLinks, getStored: () => stored, menu, menuHandlers, documentHandlers, windowHandlers, focusCalls: () => focusCalls };
}
for (const base of basePages) {
  const locales = localesFor(base);
  for (const lang of locales.filter(id => id !== 'en')) {
    for (const saved of locales.filter(id => id !== lang)) {
      const result = runLanguage(fileFor(base, lang), saved);
      assert(result.redirected === null, fileFor(base, lang) + ': explicit locale redirected by saved ' + saved);
      assert(typeof result.handlers.en === 'function', fileFor(base, lang) + ': English click handler missing');
      result.handlers.en({});
      assert(result.getStored() === 'en', fileFor(base, lang) + ': English click did not save en');
      assert(runLanguage(fileFor(base, 'en'), result.getStored()).redirected === null, fileFor(base, 'en') + ': explicit English choice redirected away');
    }
  }
  for (const saved of locales.filter(id => id !== 'en')) {
    const result = runLanguage(fileFor(base, 'en'), saved);
    const expected = 'https://example.test/repository-prefix/' + fileFor(base, saved);
    // Main-agent accepted difference: every 11-language app document URL is explicit, even without
    // a suffix, so a blocked English preference write cannot cause a bounce.
    assert(result.redirected === (base.startsWith('apps/alignerdiary/') || base.startsWith('apps/kinsanote/') || base.startsWith('apps/miaomiaojizhang/') || base.startsWith('apps/pitchsub/') ? null : expected), fileFor(base, 'en') + ': default URL preference contract drift for ' + saved);
  }
  for (const saved of [null, '', 'xx', 'ru', ...(usesFullLanguageMenu(base) ? [] : ['ar', 'it', 'zh-Hant'])]) {
    assert(runLanguage(fileFor(base, 'en'), saved).redirected === null, base + ': invalid/unsupported preference redirected');
  }
  for (const lang of locales) {
    const result = runLanguage(fileFor(base, lang), 'ja', true);
    assert(result.redirected === null, base + ': blocked storage redirected');
    assert(typeof result.handlers.en === 'function', base + ': blocked storage broke static link listener');
    result.handlers.en({});
  }
}
for (const saved of ['ja', 'zh-Hans', 'ar', 'it']) assert(runLanguage('index.html', saved, false, '/repository-prefix/', '?lang=en').redirected === null, 'explicit English home query redirected');
for (const prefix of ['/', '/repository-prefix/']) {
  assert(runLanguage('index.html', 'ar', false, prefix).redirected === 'https://example.test' + prefix + 'index.ar.html', 'default home lost saved Arabic at ' + prefix);
  for (const page of ['index.html', 'apps/kinsanote/privacy.html', 'apps/kinsanote/terms.html', 'apps/kinsanote/support.html', 'apps/miaomiaojizhang/privacy.html', 'apps/miaomiaojizhang/terms.html', 'apps/miaomiaojizhang/support.html', 'apps/pitchsub/privacy.html', 'apps/pitchsub/terms.html', 'apps/pitchsub/support.html']) {
    const explicit = runLanguage(page, 'ja', 'write', prefix, page === 'index.html' ? '?lang=en' : '');
    assert(explicit.redirected === null, page + ': English locale should beat readable saved Japanese after failed write');
    explicit.handlers.en({});
    assert(explicit.getStored() === 'ja', page + ': write-blocked fixture should retain saved Japanese');
  }
}
for (const page of ['index', 'apps/alignerdiary/privacy', 'apps/alignerdiary/changelog', 'apps/kinsanote/privacy', 'apps/miaomiaojizhang/privacy', 'apps/pitchsub/privacy']) for (const lang of ['en', 'ar', 'de']) {
  const state = runLanguage(fileFor(page, lang), null);
  assert(state.focusCalls() === 0, 'closed menu unexpectedly moved focus');
  state.menu.open = true;
  let prevented = false;
  state.documentHandlers.keydown({ key: 'Escape', preventDefault() { prevented = true; } });
  assert(!state.menu.open && prevented && state.focusCalls() === 1, 'Escape must close menu and return summary focus');
  state.menu.open = true; state.documentHandlers.click({ target: {} });
  assert(!state.menu.open, 'outside click left language menu open');
  for (const event of ['pagehide', 'pageshow']) { state.menu.open = true; state.windowHandlers[event](); assert(!state.menu.open, event + ': cached menu left open'); }
  state.menu.open = true; state.menuHandlers.toggle(); state.windowHandlers.resize();
  assert(state.menu.open, 'viewport fitting unexpectedly closed menu');
}
// Verify client-side regional App Store link adaptation without external requests.
assert(runLanguage('index.html', null, false, '/', '?lang=en', { languages: ['en-GB', 'en'] }).storeLinks[0].href === 'https://apps.apple.com/gb/app/id6811375012', 'storefront rewrite: en-GB failed');
assert(runLanguage('index.zh-Hans.html', null, false, '/', '', { languages: ['zh-HK', 'zh-Hans'] }).storeLinks[0].href === 'https://apps.apple.com/hk/app/id6811375012', 'storefront rewrite: zh-HK failed');
assert(runLanguage('index.html', null, false, '/', '?lang=en', { languages: ['ja-JP'] }).storeLinks[0].href === 'https://apps.apple.com/jp/app/id6811375012', 'storefront rewrite: ja-JP failed');
assert(runLanguage('index.html', null, false, '/', '?lang=en', { languages: ['en'], timeZone: 'Asia/Shanghai' }).storeLinks[0].href === 'https://apps.apple.com/cn/app/id6811375012', 'storefront rewrite: timezone fallback failed');
assert(runLanguage('index.zh-Hans.html', null, false, '/', '', { languages: ['en-AQ', 'en-XX'], timeZone: 'Etc/UTC' }).storeLinks[0].href === 'https://apps.apple.com/cn/app/id6811375012', 'storefront rewrite: invalid region should keep static href');
console.log(`PASS: ${expectedFiles.length} pages, ${checks} static and language assertions. VM preference checks are not browser layout/focus/glyph verification.`);
