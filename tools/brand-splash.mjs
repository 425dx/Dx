// Shared helpers for the D*JENNerate brand splash rule (see AGENTS.md).
// - Discovers every app folder under D-JENN-erate-Apps-Co/ (Flutter or npm).
// - Copies brand/logo.png and brand/intro.mp4 into each app.
// - Syncs the shared splash template into each app.
// - Reports rule problems for tools/verify-all.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));
export const repoRoot = path.resolve(toolsDir, '..');
export const companyDir = path.join(repoRoot, 'D-JENN-erate-Apps-Co');
export const brandDir = path.join(companyDir, 'brand');
export const splashTemplateDir = path.join(brandDir, 'splash');

// Files copied from brand/ into apps. intro.webm is optional.
export const BRAND_FILES = ['logo.png', 'intro.mp4', 'intro.webm'];
// Files that must exist in brand/ and in every built app.
export const REQUIRED_BRAND_FILES = ['logo.png', 'intro.mp4'];

const IGNORED_DIRS = new Set(['brand', 'previews', 'scripts', 'node_modules']);

// Every app folder is discovered by its manifest: pubspec.yaml (Flutter) or package.json (npm).
export function discoverApps() {
  const apps = [];
  for (const entry of fs.readdirSync(companyDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
    const dir = path.join(companyDir, entry.name);
    if (fs.existsSync(path.join(dir, 'pubspec.yaml'))) {
      apps.push({ slug: entry.name, dir, kind: 'flutter' });
    } else if (fs.existsSync(path.join(dir, 'package.json'))) {
      // npm apps: Chrome extension (public/manifest.json), app with its own API server
      // (server/index.js), or a plain web app (built into dist/).
      let kind = 'web';
      if (fs.existsSync(path.join(dir, 'public', 'manifest.json'))) kind = 'extension';
      else if (fs.existsSync(path.join(dir, 'server', 'index.js'))) kind = 'api';
      else if (fs.existsSync(path.join(dir, 'src', 'app.html'))) kind = 'static';
      apps.push({ slug: entry.name, dir, kind });
    }
  }
  return apps;
}

export function brandTargetDir(app) {
  if (app.kind === 'flutter') return path.join(app.dir, 'assets', 'brand');
  const publicDir = path.join(app.dir, 'public');
  return fs.existsSync(publicDir) ? path.join(publicDir, 'brand') : null;
}

// Copy brand files into an app. Removes stale brand files that are no longer in brand/.
export function copyBrandFiles(app) {
  const targetDir = brandTargetDir(app);
  if (!targetDir) return 0;
  fs.mkdirSync(targetDir, { recursive: true });
  let copied = 0;
  for (const name of BRAND_FILES) {
    const source = path.join(brandDir, name);
    const target = path.join(targetDir, name);
    if (fs.existsSync(source)) {
      fs.copyFileSync(source, target);
      copied += 1;
    } else if (fs.existsSync(target)) {
      fs.rmSync(target);
    }
  }
  return copied;
}

// Splash template copies that belong in an app.
// Flutter apps always get lib/widgets/brand_splash.dart.
// npm apps get src/BrandSplash.jsx + src/brand-splash.css when src/BrandSplash.jsx exists
// (create an empty placeholder to opt a new React app in; build-all fills it from the template).
export function splashFiles(app) {
  if (app.kind === 'flutter') {
    return [
      {
        key: 'flutter',
        template: path.join(splashTemplateDir, 'flutter', 'brand_splash.dart'),
        target: path.join(app.dir, 'lib', 'widgets', 'brand_splash.dart'),
      },
    ];
  }
  const srcDir = path.join(app.dir, 'src');
  if (app.kind === 'static') {
    // Plain HTML apps: the static splash template is synced into src/ and the app build
    // script inlines it before the app HTML.
    return [
      {
        key: 'static-html',
        template: path.join(splashTemplateDir, 'web-static', 'splash.html'),
        target: path.join(srcDir, 'splash.html'),
      },
      {
        key: 'static-js',
        template: path.join(splashTemplateDir, 'web-static', 'brand-splash.js'),
        target: path.join(srcDir, 'brand-splash.js'),
      },
      { key: 'web-css', template: path.join(splashTemplateDir, 'web', 'brand-splash.css'), target: path.join(srcDir, 'brand-splash.css') },
    ];
  }
  const jsxTarget = path.join(srcDir, 'BrandSplash.jsx');
  if (!fs.existsSync(srcDir) || !fs.existsSync(jsxTarget)) return [];
  return [
    { key: 'web-jsx', template: path.join(splashTemplateDir, 'web', 'BrandSplash.jsx'), target: jsxTarget },
    { key: 'web-css', template: path.join(splashTemplateDir, 'web', 'brand-splash.css'), target: path.join(srcDir, 'brand-splash.css') },
  ];
}

// Copy the shared splash template into the app. Returns the files that changed.
export function syncSplash(app) {
  const synced = [];
  for (const file of splashFiles(app)) {
    if (!fs.existsSync(file.template)) continue;
    const before = fs.existsSync(file.target) ? fs.readFileSync(file.target) : null;
    const after = fs.readFileSync(file.template);
    if (!before || !before.equals(after)) {
      fs.mkdirSync(path.dirname(file.target), { recursive: true });
      fs.writeFileSync(file.target, after);
      synced.push(path.relative(repoRoot, file.target));
    }
  }
  return synced;
}

export function distDirFor(app) {
  return app.kind === 'flutter' ? path.join(app.dir, 'build', 'web') : path.join(app.dir, 'dist');
}

export function builtBrandDir(app) {
  return app.kind === 'flutter'
    ? path.join(distDirFor(app), 'assets', 'assets', 'brand')
    : path.join(distDirFor(app), 'brand');
}

function sourceUsesSplash(app) {
  if (app.kind === 'flutter') {
    const libDir = path.join(app.dir, 'lib');
    if (!fs.existsSync(libDir)) return false;
    for (const entry of fs.readdirSync(libDir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.dart')) {
        if (fs.readFileSync(path.join(libDir, entry.name), 'utf8').includes('BrandGate')) return true;
      }
    }
    return false;
  }
  if (app.kind === 'static') return fs.existsSync(path.join(app.dir, 'src', 'app.html'));
  const srcDir = path.join(app.dir, 'src');
  if (!fs.existsSync(srcDir)) return false;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isFile() && /\.(jsx?|tsx?)$/.test(entry.name) && entry.name !== 'BrandSplash.jsx') {
      if (fs.readFileSync(path.join(srcDir, entry.name), 'utf8').includes('BrandSplash')) return true;
    }
  }
  return false;
}

// Returns a list of rule violations. Empty list means the brand splash rule is met.
export function brandSplashProblems() {
  const problems = [];
  for (const name of REQUIRED_BRAND_FILES) {
    if (!fs.existsSync(path.join(brandDir, name))) problems.push(`missing brand/${name}`);
  }
  for (const rel of ['flutter/brand_splash.dart', 'web/BrandSplash.jsx', 'web/brand-splash.css']) {
    if (!fs.existsSync(path.join(splashTemplateDir, rel))) problems.push(`missing brand/splash/${rel}`);
  }

  for (const app of discoverApps()) {
    if (app.kind === 'flutter') {
      const target = path.join(app.dir, 'lib', 'widgets', 'brand_splash.dart');
      if (!fs.existsSync(target)) problems.push(`${app.slug}: missing lib/widgets/brand_splash.dart`);
    } else if (app.kind === 'static') {
      const builtIndex = path.join(distDirFor(app), 'index.html');
      if (fs.existsSync(builtIndex) && !fs.readFileSync(builtIndex, 'utf8').includes('id="brand-splash"')) {
        problems.push(`${app.slug}: built app does not include the brand splash`);
      }
    } else {
      const jsx = path.join(app.dir, 'src', 'BrandSplash.jsx');
      if (!fs.existsSync(jsx)) problems.push(`${app.slug}: missing src/BrandSplash.jsx (add the shared BrandSplash to this app)`);
    }

    for (const file of splashFiles(app)) {
      if (!fs.existsSync(file.target)) {
        problems.push(`${app.slug}: missing ${path.relative(app.dir, file.target)}`);
      } else if (fs.existsSync(file.template) && !fs.readFileSync(file.target).equals(fs.readFileSync(file.template))) {
        problems.push(`${app.slug}: ${path.relative(app.dir, file.target)} differs from brand/splash template (run build-all or fix the template)`);
      }
    }

    if (!sourceUsesSplash(app)) {
      problems.push(`${app.slug}: app code does not show the BrandSplash first (Flutter: BrandGate, web: BrandSplash)`);
    }

    const builtDir = builtBrandDir(app);
    for (const name of REQUIRED_BRAND_FILES) {
      if (!fs.existsSync(path.join(builtDir, name))) {
        problems.push(`${app.slug}: built app is missing ${name} (run node tools/build-all.mjs)`);
      }
    }
  }
  return problems;
}
