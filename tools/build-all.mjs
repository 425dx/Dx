// Builds all apps so the preview hub can serve them on one origin.
//   node tools/build-all.mjs                  build everything
//   node tools/build-all.mjs x-act-le        build one app
//
// Flutter web builds use --base-href /apps/<slug>/ so they work under the hub.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(toolsDir, '..');
const companyDir = path.join(repoRoot, 'D-JENN-erate-Apps-Co');

const FLUTTER_APPS = [
  { slug: 'im-rich-bitch-core', dir: path.join(companyDir, 'im-rich-bitch-core') },
  { slug: 'da-og-guardian', dir: path.join(companyDir, 'da-og-guardian') },
];

const NPM_APPS = [
  { slug: 'x-act-le', dir: path.join(companyDir, 'x-act-le') },
  { slug: 'dead-ass-extension', dir: path.join(companyDir, 'dead-ass-extension') },
];

const only = new Set(process.argv.slice(2).filter((arg) => !arg.startsWith('-')));
const want = (slug) => only.size === 0 || only.has(slug);
const isWindows = process.platform === 'win32';

// Company brand assets (logo or intro video) live in D-JENN-erate-Apps-Co/brand/.
// Copy them into the apps that bundle their own assets.
const brandDir = path.join(companyDir, 'brand');
const BRAND_FILES = ['logo.png', 'intro.mp4', 'intro.webm'];

function copyBrand(targetDir) {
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

function run(command, args, cwd) {
  console.log(`\n$ ${command} ${args.join(' ')}   (${path.relative(repoRoot, cwd)})`);
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: isWindows,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed with exit code ${result.status}`);
}

function findFlutter() {
  const localBin = path.join(
    companyDir,
    '.flutter-sdk',
    'bin',
    isWindows ? 'flutter.bat' : 'flutter',
  );
  if (fs.existsSync(localBin)) return localBin;
  const probe = spawnSync('flutter', ['--version'], { stdio: 'ignore', shell: isWindows });
  if (probe.status === 0) return 'flutter';
  return null;
}

let failed = 0;
let flutterBin = null;

for (const app of FLUTTER_APPS.filter((item) => want(item.slug))) {
  try {
    if (!flutterBin) flutterBin = findFlutter();
    if (!flutterBin) {
      throw new Error(
        'Flutter 3.50.4 was not found. Install it with: ./D-JENN-erate-Apps-Co/scripts/install-flutter.sh',
      );
    }
    const brandCopied = copyBrand(path.join(app.dir, 'assets', 'brand'));
    if (brandCopied > 0) {
      console.log(`Brand assets: copied ${brandCopied} file(s) into ${app.slug}/assets/brand`);
    }
    run(flutterBin, ['pub', 'get'], app.dir);
    run(flutterBin, ['build', 'web', '--base-href', `/apps/${app.slug}/`], app.dir);
    console.log(`Built ${app.slug} -> D-JENN-erate-Apps-Co/${app.slug}/build/web`);
  } catch (err) {
    failed += 1;
    console.error(`FAILED ${app.slug}: ${err.message}`);
  }
}

for (const app of NPM_APPS.filter((item) => want(item.slug))) {
  try {
    if (app.slug === 'x-act-le') {
      const brandCopied = copyBrand(path.join(app.dir, 'public', 'brand'));
      if (brandCopied > 0) {
        console.log(`Brand assets: copied ${brandCopied} file(s) into x-act-le/public/brand`);
      }
    }
    if (!fs.existsSync(path.join(app.dir, 'node_modules'))) {
      run('npm', ['install', '--no-audit', '--no-fund'], app.dir);
    }
    run('npm', ['run', 'build'], app.dir);
    console.log(`Built ${app.slug}`);
  } catch (err) {
    failed += 1;
    console.error(`FAILED ${app.slug}: ${err.message}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} app build(s) failed.`);
  process.exitCode = 1;
} else {
  console.log('\nAll requested apps are built. Start the hub: node tools/hub/server.mjs');
}
