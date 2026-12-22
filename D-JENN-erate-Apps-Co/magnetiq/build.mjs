// Builds this static 20X suite app into dist/ with the D*JENNerate brand splash first.
// Splash files come from the shared template (synced by tools/build-all.mjs). Do not edit them here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
const hub = JSON.parse(read('hub.json'));
const appName = hub.name;

const appHtml = read('src/app.html');
const splashHtml = read('src/splash.html')
  .replace('<script src="brand-splash.js"></script>', '')
  .replaceAll('Your App Name', () => appName);
const splashCss = read('src/brand-splash.css');
const splashJs = read('src/brand-splash.js');

if (!appHtml.includes('</head>') || !/<body[^>]*>/.test(appHtml)) {
  throw new Error('src/app.html must have a <head> and a <body>');
}
const html = appHtml
  .replace('</head>', () => '  <style id="brand-splash-css">\n' + splashCss + '\n  </style>\n</head>')
  .replace(/<body[^>]*>/, (tag) => tag + '\n' + splashHtml + '\n<script id="brand-splash-js">\n' + splashJs + '\n</script>');

const dist = path.join(dir, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'index.html'), html);
const publicDir = path.join(dir, 'public');
if (fs.existsSync(publicDir)) fs.cpSync(publicDir, dist, { recursive: true });
console.log('Built ' + appName + ' -> ' + path.join('D-JENN-erate-Apps-Co', path.basename(dir), 'dist', 'index.html'));
