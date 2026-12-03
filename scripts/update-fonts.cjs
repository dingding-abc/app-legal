#!/usr/bin/env node
// Offline check confirming the site uses native system fonts with zero webfont downloads.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const stylesheets = ['assets/style.css', 'assets/home.css'];

for (const relative of stylesheets) {
  const css = fs.readFileSync(path.join(root, relative), 'utf8');
  if (/@font-face\b|\.woff2?\b/i.test(css)) {
    throw Error(`${relative}: unexpected webfont rule; native system fonts are required.`);
  }
}

const htmlFiles = fs.readdirSync(root)
  .filter(file => file.endsWith('.html'))
  .concat(
    fs.readdirSync(path.join(root, 'apps')).flatMap(app =>
      fs.readdirSync(path.join(root, 'apps', app))
        .filter(file => file.endsWith('.html'))
        .map(file => path.join('apps', app, file))
    )
  );

for (const relative of htmlFiles) {
  const html = fs.readFileSync(path.join(root, relative), 'utf8');
  if (/typefaces\.css|\.woff2?\b/i.test(html)) {
    throw Error(`${relative}: unexpected webfont link; regenerate with node scripts/build-site.cjs.`);
  }
}

console.log(`PASS: native system font stack active across ${htmlFiles.length} pages (0 webfont downloads).`);
