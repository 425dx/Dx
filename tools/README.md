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

| Route | What it serves |
| --- | --- |
| `/` | Dashboard: one card per app, copy link, LAN addresses |
| `/apps/im-rich-bitch-core/` | Flutter web build of I.M R.I.C.H Bit.C.H |
| `/apps/da-og-guardian/` | Flutter web build of Da OG |
| `/apps/x-act-le/` | X ACT LE React shell; API proxied from `/apps/x-act-le/api/...` |
| `/apps/dead-ass-extension/` | D.E.A.D@$$ install guide, screenshots and zip download |
| `/downloads/dead-ass-extension.zip` | Unpacked extension as a zip |
| `/previews/<file>` | Screenshots from `previews/` |
| `/api/hub/status` | JSON status of every app and access URLs |

The hub starts the X ACT LE API itself on `127.0.0.1:8787` (change with `API_PORT=...`) and stops it when the hub stops.

## Build

```bash
node tools/build-all.mjs                 # all apps
node tools/build-all.mjs x-act-le        # one app (slug)
```

App folders are discovered from `D-JENN-erate-Apps-Co/<slug>/`: `pubspec.yaml` means Flutter (`--base-href /apps/<slug>/`), `package.json` means npm (`npm run build`). Before each build, the brand files (`brand/logo.png`, `brand/intro.mp4`) are copied into the app and the shared splash template (`brand/splash/`) is synced into it (helpers in `tools/brand-splash.mjs`). X ACT LE is built with Vite `base: './'` and relative `api/...` calls.

## Verify in Chromium

```bash
cd tools && npm run verify
```

Starts a temporary hub on port 3100 (API 8789), checks the brand splash rule (shared template synced into every app, `intro.mp4` + `logo.png` bundled in every built app), the dashboard, both Flutter web builds, X ACT LE (UI + API through the proxy) and the Chrome extension (loads `dist/` unpacked, checks and skips the popup splash, adds a watched email, checks the banner and toolbar badge), then saves screenshots in `previews/`.

Environment variables: `VERIFY_PORT`, `VERIFY_API_PORT`. If Chromium cannot start in a minimal container, run with `FONTCONFIG_FILE` and `LD_LIBRARY_PATH` pointing at installed system libraries, or run on a machine with a normal desktop.

## Access from other devices

- **Host desktop / local network:** start the hub on the host. It prints links like `http://<lan-ip>:3000`. Open the same link on dev.1, dev.2, phones and tablets on that network. The hub page also lists these links under "On your network".
- **Freebuff cloud:** only port 3000 is exposed. Keep the hub on port 3000 (`PORT=3000 node tools/hub/server.mjs`) and open the preview link from any device.
