# AGENTS.md — build, preview and verify this repo

This repository is the D*JENNerate APPS.Co workspace. All apps live in `D-JENN-erate-Apps-Co/`.
The folder name is safe on Windows, macOS and Linux.

```bash
cd D-JENN-erate-Apps-Co
```

## Brand splash rule (all apps, existing and future)

**Rule:** every app in this repo must show the D*JENNerate brand splash as its first screen. This applies to every existing app and to every new app added later.

- The splash plays `brand/intro.mp4` (the D*JENNerate animation, muted, 10 s). It ends when the video ends or when the user clicks or taps. If the video is missing or cannot play, it falls back to `brand/logo.png` (about 2.4 s), then to the built-in "DJ" mark (about 2 s). Then the app fades in.
- Shared template (single source of truth): `D-JENN-erate-Apps-Co/brand/splash/` — `flutter/brand_splash.dart` (Flutter), `web/BrandSplash.jsx` + `web/brand-splash.css` (React), `web-static/` (plain HTML). Details: `brand/splash/README.md`.
- Never edit the splash copy inside an app directly. Edit the template, then run `node tools/build-all.mjs`. It discovers every app folder, copies `brand/logo.png` + `brand/intro.mp4` into the app, syncs the template into the app, and builds it.
- New Flutter app: folder `D-JENN-erate-Apps-Co/<slug>/` with `pubspec.yaml` (`video_player` dependency, `assets/brand/` asset entry) and `BrandGate(appName: '<App Name>', child: ...)` wrapping the first screen in `lib/main.dart`.
- New React/web app: folder `D-JENN-erate-Apps-Co/<slug>/` with `package.json` (`build` script writing to `dist/`) and a `public/` folder. Create a placeholder `src/BrandSplash.jsx` to opt in (build-all fills it and `src/brand-splash.css` from the template), then render `<BrandSplash appName="<App Name>" onDone={...} />` before the app UI.
- Static 20X suite app: folder with `package.json`, `hub.json`, `src/app.html` and a `build.mjs` like the other 20X apps. Build-all syncs `brand/splash/web-static/splash.html` + `brand-splash.js` and `brand/splash/web/brand-splash.css` into `src/`; `build.mjs` inlines them into `dist/index.html` and copies `public/` (with `brand/`).
- `cd tools && npm run verify` checks this rule: brand files exist, every app uses the synced template and shows the splash, and every built app bundles `intro.mp4` + `logo.png`. A missing or different splash fails verify.
- Do not replace the brand splash with another first screen, or change `brand/intro.mp4` / `brand/logo.png`, without the user's approval.

## Tooling in this repo

| Tool | Where | Use |
| --- | --- | --- |
| Preview hub | `tools/hub/server.mjs` | Discovers every app folder and serves the dashboard, all apps and app APIs from one port (default 3000, binds `0.0.0.0`). |
| Build all | `tools/build-all.mjs` | Discovers every app folder and builds it (Flutter with `/apps/<slug>/` base path, npm apps with `npm run build`). |
| Verify all | `tools/verify-all.mjs` (`cd tools && npm run verify`) | Starts a temporary hub, checks every app type in Chromium, saves screenshots to `previews/`. |
| Setup | `tools/setup-tools.sh` | Installs Flutter 3.50.4, npm packages, Playwright Chromium and builds all apps. |
| Flutter SDK | `D-JENN-erate-Apps-Co/.flutter-sdk/` (git-ignored) | Pinned by `.flutter-version` (3.50.4). Reinstall with `D-JENN-erate-Apps-Co/scripts/install-flutter.sh`. |

Requirements: Node.js 24 (X ACT LE uses `node:sqlite`) and Chromium for extension checks.

## Preview routes

The preview hub finds apps by itself, the same way the build does (`discoverApps()` in `tools/brand-splash.mjs`). Every app folder gets a card and a route `/apps/<slug>/`. Do not add new apps to a list in `tools/hub/server.mjs` or `tools/hub/public/hub.js`.

| App | Folder | Type | Hub route |
| --- | --- | --- | --- |
| I.M R.I.C.H Bit.C.H | `im-rich-bitch-core/` | Flutter web build | `/apps/im-rich-bitch-core/` |
| Da OG | `da-og-guardian/` | Flutter web build | `/apps/da-og-guardian/` |
| X ACT LE | `x-act-le/` | React shell + Node/SQLite API | `/apps/x-act-le/` |
| D.E.A.D@$$ | `dead-ass-extension/` | Chrome extension (Manifest V3) | `/apps/dead-ass-extension/` (guide page) |
| 20X suite apps (20 folders) | `cognivolt/`, `voltreel/`, `cathodix/`, `chromavault/`, `vaultpulse/`, `sonovolt/`, `mirageblink/`, `magnetiq/`, `glottpulse/`, `splicekinetix/`, `artifexium/`, `veridex/`, `kinetinote/`, `prismatix/`, `voxforge/`, `shardvault/`, `nocturneflux/`, `mythosbox/`, `kaijuvision/`, `nexusarcade/` | Static web app (plain HTML in `src/app.html`) | `/apps/<slug>/` |

App type comes from the folder: `pubspec.yaml` = Flutter (`build/web`), `public/manifest.json` = Chrome extension (`dist/` + guide page + `/downloads/<slug>.zip`), `server/index.js` = web app with its own API (`dist/` + `/apps/<slug>/api/...` proxy), `package.json` + `src/app.html` = static 20X suite app (its own `build.mjs` inlines the splash into `dist/index.html`), other `package.json` = web app (`dist/`). Optional `<slug>/hub.json` sets the card text and colors (`name`, `tag`, `blurb`, `icon`, `accent`, `preview`, `open`). Without it, the hub uses the splash app name and defaults.

Hub extras: `/api/hub/status` (JSON app status and access URLs), `/previews/<file>` (screenshots), `/downloads/<slug>.zip` (extension apps), `/brand/<file>` (company logo / intro video).

## Commands

```bash
# one-time setup
./tools/setup-tools.sh

# rebuild after app changes
node tools/build-all.mjs                 # all apps
node tools/build-all.mjs x-act-le        # one app (slug)

# preview hub
node tools/hub/server.mjs                # http://localhost:3000, network URLs printed
PORT=8080 node tools/hub/server.mjs      # other port
PORT=8080 API_PORT=8788 node tools/hub/server.mjs   # avoid an API port clash

# verify all app types in Chromium (refreshes previews/)
cd tools && npm run verify
```

## Brand splash details (`D-JENN-erate-Apps-Co/brand/`)

The rule is at the top of this file. Implementation map:

- Brand files: `brand/intro.mp4` (D*JENNerate animation, H.264 + AAC, 10 s) and `brand/logo.png` (emblem, 512×512). Both are present. `tools/build-all.mjs` copies them into every Flutter app (`assets/brand/`) and every web app with a `public/` folder (`public/brand/`, so Vite outputs `dist/brand/`).
- Template: `brand/splash/flutter/brand_splash.dart`, `brand/splash/web/BrandSplash.jsx`, `brand/splash/web/brand-splash.css`, `brand/splash/web-static/`. `tools/brand-splash.mjs` discovers apps (`pubspec.yaml` = Flutter, `package.json` = npm), copies brand files, syncs the template, and reports rule problems. `tools/build-all.mjs` calls it before building; `tools/verify-all.mjs` runs `brandSplashProblems()` as the "brand splash rule" check.
- Flutter apps: `lib/widgets/brand_splash.dart` (synced copy of the template; `BrandGate` + `video_player`). Plays `assets/brand/intro.mp4` muted, max 12 s, ends on video end, falls back to `assets/brand/logo.png` or the mark. Tap to skip.
- 20X suite static apps: `src/splash.html`, `src/brand-splash.js`, `src/brand-splash.css` (synced copies of `brand/splash/web-static/` and `brand/splash/web/brand-splash.css`). `build.mjs` puts the splash markup first in `<body>` and inlines the CSS + JS. The splash script sets `brand/intro.mp4`, then falls back to `brand/logo.png`, then the mark; click skips.
- X ACT LE: `src/BrandSplash.jsx` + `src/brand-splash.css` (synced copies); `App.jsx` renders `<BrandSplash appName="X ACT LE" onDone={...} />`. Loads relative `brand/intro.mp4`.
- D.E.A.D@$$ extension popup: `src/BrandSplash.jsx` + `src/brand-splash.css` (synced copies); `Popup.jsx` renders `<BrandSplash appName="D.E.A.D@$$" onDone={...} />`. The video is bundled from `public/brand/` into `dist/brand/`. Verify clicks the splash to skip it before testing the watch list.
- Preview hub dashboard: overlay in `tools/hub/public/index.html` + `hub.js`; tries `/brand/intro.mp4`, then `/brand/logo.png`, then the mark. Click or wait to skip.
- All splash screens cap the video at 12 s, skip on click/tap, and fade out (about 0.42 s). `tools/verify-all.mjs` waits for the splash to close before taking app screenshots (13 s wait for Flutter apps when `brand.video` is present).
- `assets/brand/brand.txt` in the Flutter apps is old placeholder documentation and is not used by the splash.

## App notes for agents

### Flutter apps (`im-rich-bitch-core`, `da-og-guardian`)
- Flutter 3.50.4 / Dart 3.14. Use the repo SDK: `export PATH="$PWD/D-JENN-erate-Apps-Co/.flutter-sdk/bin:$PATH"`.
- In Flutter 3.50, Material comes from `package:material_ui/material_ui.dart`, not `package:flutter/material.dart`.
- Web builds for the hub must use `--base-href /apps/<slug>/`. `tools/build-all.mjs` does this. A plain `flutter build web` gives a root-based build that will not load under `/apps/.../`.
- `flutter analyze --no-pub` and `flutter build web` are the checks. The apps are mobile-sized (430x900 is the preview viewport).

### X ACT LE (`x-act-le`)
- React + Vite front end (`base: './'`) and a Node HTTP server with SQLite (`server/index.js`, database `data/xactle.db`, git-ignored, seeds two tenants when empty).
- The UI calls `api/...` relative paths, so it works at `/` (standalone, port 3000), in Vite dev (`/api` proxy to 8787), and under `/apps/x-act-le/` in the hub.
- The hub starts the API itself on `127.0.0.1:8787` (override with `API_PORT`) and proxies `/apps/x-act-le/api/*`. Do not start a second X ACT LE server on port 3000 while the hub uses 3000.
- Verify data isolation: member deletes are scoped by `tenant_id`.

### D.E.A.D@$$ extension (`dead-ass-extension`)
- Manifest V3; `npm run build` outputs the unpacked extension in `dist/` (popup React bundle + `manifest.json`, `content.js`, `background.js`, `icons/`).
- An extension cannot run inside a web page or iframe. Do not try to preview `popup.html` as a website. Use it in Chromium with:
  `--disable-extensions-except=<abs dist path>` and `--load-extension=<abs dist path>` via Playwright `launchPersistentContext` with `channel: 'chromium'` (see `tools/verify-all.mjs`).
- The hub serves a guide page at `/apps/dead-ass-extension/` and the zip at `/downloads/dead-ass-extension.zip`.
- Data stays in `chrome.storage.local`; the extension must not make network requests.

## Rules that must not change

- `im-rich-bitch-core` is a dashboard only. Never add transaction interception, automatic fees, wallet keys or coin transfers. Fee stays 0%.
- `da-og-guardian` stores no bank details and has no live billing. Connect a payment provider on a server before charging users.
- `dead-ass-extension` checks page text locally only. No scraping daemon, no telemetry, no external calls.

## Environment notes

- Freebuff cloud preview exposes only port 3000, so keep the hub on 3000 there (`PORT=3000`). The preview URL works from any device with internet access.
- When the hub runs on the host desktop, its printed network URLs (also in `/api/hub/status` and the hub's "On your network" panel) work from dev.1, dev.2, phones and tablets on the same LAN.
- Git-ignored: `D-JENN-erate-Apps-Co/.flutter-sdk/`, `**/node_modules/`, `**/build/`, `**/dist/`, `x-act-le/data/`, and the brand copies synced into apps (`**/public/brand/`, Flutter `assets/brand/logo.png` + `intro.mp4`). Brand files are committed once in `D-JENN-erate-Apps-Co/brand/`. Do not commit the copies.
- Screenshots belong in `previews/` and are refreshed by `tools/verify-all.mjs`.
