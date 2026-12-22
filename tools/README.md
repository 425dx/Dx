# tools/ — preview, build and verify

Tooling for previewing all app types in this repo on one link.

## One-time setup

```bash
./tools/setup-tools.sh
```

This installs Flutter 3.50.4 (into `D-JENN-erate-Apps-Co/.flutter-sdk/`), npm packages, Playwright Chromium and builds all apps. On Linux, if Chromium cannot start because of missing OS libraries:

```bash
cd tools && sudo npx playwright install-deps chromium
```

## Preview hub

```bash
node tools/hub/server.mjs              # http://localhost:3000, listens on 0.0.0.0
PORT=8080 node tools/hub/server.mjs    # other port
```

The hub finds apps by itself. It uses the same discovery as the build (`discoverApps()` in `tools/brand-splash.mjs`): every folder in `D-JENN-erate-Apps-Co/` with a `pubspec.yaml` (Flutter), a `public/manifest.json` (Chrome extension), a `server/index.js` (web app with its own API), a `package.json` + `src/app.html` (static 20X suite web app) or another `package.json` (web app) gets a card on the dashboard and a route at `/apps/<slug>/`. Do not add apps to a list in the server. New folders show up on the next status request, with no hub restart. New API apps start on the next status request.

| Route | What it serves |
| --- | --- |
| `/` | Dashboard: one card per discovered app, copy link, LAN addresses |
| `/apps/<slug>/` | The app: Flutter build, web build, or extension install guide |
| `/apps/<slug>/api/...` | API passthrough for apps with `server/index.js` |
| `/downloads/<slug>.zip` | Unpacked extension as a zip (extension apps only) |
| `/previews/<file>` | Screenshots from `previews/` |
| `/api/hub/status` | JSON status of every app and access URLs |

Examples: `/apps/im-rich-bitch-core/`, `/apps/da-og-guardian/`, `/apps/x-act-le/`, `/apps/dead-ass-extension/`, `/apps/cognivolt/`, `/downloads/dead-ass-extension.zip`.

Card text and colors come from an optional `hub.json` in the app folder: `{ "name", "tag", "blurb", "icon", "accent", "preview", "open" }`. Without `hub.json`, the hub uses the app name from the splash code, a preview at `/previews/<slug>.png` if it exists, and simple defaults.

The hub starts each API app (`server/index.js`, e.g. X ACT LE) itself on `127.0.0.1:8787` (change with `API_PORT=...`, one port per API app) and stops it when the hub stops.

## Build

```bash
node tools/build-all.mjs                 # all apps
node tools/build-all.mjs x-act-le        # one app (slug)
```

App folders are discovered from `D-JENN-erate-Apps-Co/<slug>/`: `pubspec.yaml` means Flutter (`--base-href /apps/<slug>/`), `package.json` means npm (`npm run build`). Static 20X suite apps have a `build.mjs` and no npm dependencies, so build-all skips `npm install` for them. Before each build, the brand files (`brand/logo.png`, `brand/intro.mp4`) are copied into the app and the shared splash template (`brand/splash/`) is synced into it (helpers in `tools/brand-splash.mjs`). X ACT LE is built with Vite `base: './'` and relative `api/...` calls.

## Verify in Chromium

```bash
cd tools && npm run verify
```

Starts a temporary hub on port 3100 (API 8789), checks the brand splash rule (shared template synced into every app, `intro.mp4` + `logo.png` bundled in every built app), both Flutter web builds, the 20X suite static apps (splash video, click to skip, app stage renders), X ACT LE (UI + API through the proxy), the Chrome extension (loads `dist/` unpacked, checks and skips the popup splash, adds a watched email, checks the banner and toolbar badge) and the dashboard (runs last so `hub.png` shows the fresh previews), then saves screenshots in `previews/`.

Environment variables: `VERIFY_PORT`, `VERIFY_API_PORT`. If Chromium cannot start in a minimal container, run with `FONTCONFIG_FILE` and `LD_LIBRARY_PATH` pointing at installed system libraries, or run on a machine with a normal desktop.

## Access from other devices

- **Host desktop / local network:** start the hub on the host. It prints links like `http://<lan-ip>:3000`. Open the same link on dev.1, dev.2, phones and tablets on that network. The hub page also lists these links under "On your network".
- **Freebuff cloud:** only port 3000 is exposed. Keep the hub on port 3000 (`PORT=3000 node tools/hub/server.mjs`) and open the preview link from any device.
