// Builds every app so the preview hub can serve them on one origin.
//   node tools/build-all.mjs                  build everything
//   node tools/build-all.mjs x-act-le        build one app (slug)
//
// Apps are discovered from D-JENN-erate-Apps-Co/<slug>/:
//   pubspec.yaml  -> Flutter web app (built with --base-href /apps/<slug>/)
//   package.json  -> npm app (runs "npm run build"; static apps have src/app.html)
// Before each build, brand files (brand/logo.png, brand/intro.mp4) are copied into the app and
// the shared D*JENNerate splash template (brand/splash/) is synced into the app.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  companyDir,
  copyBrandFiles,
  discoverApps,
  repoRoot,
  syncSplash,
} from './brand-splash.mjs';

const only = new Set(process.argv.slice(2).filter((arg) => !arg.startsWith('-')));
const want = (slug) => only.size === 0 || only.has(slug);
const isWindows = process.platform === 'win32';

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

for (const app of discoverApps().filter((item) => want(item.slug))) {
  try {
    const brandCopied = copyBrandFiles(app);
    if (brandCopied > 0) {
      const rel = app.kind === 'flutter' ? 'assets/brand' : 'public/brand';
      console.log(`Brand assets: copied ${brandCopied} file(s) into ${app.slug}/${rel}`);
    }
    const synced = syncSplash(app);
    if (synced.length > 0) {
      console.log(`Splash template: updated ${synced.join(', ')}`);
    }

    if (app.kind === 'flutter') {
      if (!flutterBin) flutterBin = findFlutter();
      if (!flutterBin) {
        throw new Error(
          'Flutter 3.50.4 was not found. Install it with: ./D-JENN-erate-Apps-Co/scripts/install-flutter.sh',
        );
      }
      run(flutterBin, ['pub', 'get'], app.dir);
      run(flutterBin, ['build', 'web', '--base-href', `/apps/${app.slug}/`], app.dir);
      console.log(`Built ${app.slug} -> D-JENN-erate-Apps-Co/${app.slug}/build/web`);
    } else {
      const pkg = JSON.parse(fs.readFileSync(path.join(app.dir, 'package.json'), 'utf8'));
      const hasDeps =
        Object.keys(pkg.dependencies || {}).length + Object.keys(pkg.devDependencies || {}).length > 0;
      if (hasDeps && !fs.existsSync(path.join(app.dir, 'node_modules'))) {
        run('npm', ['install', '--no-audit', '--no-fund'], app.dir);
      }
      run('npm', ['run', 'build'], app.dir);
      console.log(`Built ${app.slug}`);
    }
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
