# AGENTS.md — build, preview and verify this repo

This repository is the D*JENNerate APPS.Co workspace. All apps live in `d*JENNerate-Apps-Co/`.
Quote the folder name in shell commands because of the `*`:

```bash
cd 'd*JENNerate-Apps-Co'
```

## Tooling in this repo

| Tool | Where | Use |
| --- | --- | --- |
| Preview hub | `tools/hub/server.mjs` | Serves the dashboard and all four apps from one port (default 3000, binds `0.0.0.0`). |
| Build all | `tools/build-all.mjs` | Builds the Flutter web apps (with `/apps/<slug>/` base path), X ACT LE and the extension. |
| Verify all | `tools/verify-all.mjs` (`cd tools && npm run verify`) | Starts a temporary hub, checks every app type in Chromium, saves screenshots to `previews/`. |
| Setup | `tools/setup-tools.sh` | Installs Flutter 3.50.4, npm packages, Playwright Chromium and builds all apps. |
| Flutter SDK | `d*JENNerate-Apps-Co/.flutter-sdk/` (git-ignored) | Pinned by `.flutter-version` (3.50.4). Reinstall with `d*JENNerate-Apps-Co/scripts/install-flutter.sh`. |

Requirements: Node.js 24 (X ACT LE uses `node:sqlite`) and Chromium for extension checks.

## Preview routes

| App | Folder | Type | Hub route |
| --- | --- | --- | --- |
| I.M R.I.C.H Bit.C.H | `im-rich-bitch-core/` | Flutter web build | `/apps/im-rich-bitch-core/` |
| Da OG | `da-og-guardian/` | Flutter web build | `/apps/da-og-guardian/` |
| X ACT LE | `x-act-le/` | React shell + Node/SQLite API | `/apps/x-act-le/` |
| D.E.A.D@$$ | `dead-ass-extension/` | Chrome extension (Manifest V3) | `/apps/dead-ass-extension/` (guide page) |

Hub extras: `/api/hub/status` (JSON app status and access URLs), `/previews/<file>` (screenshots), `/downloads/dead-ass-extension.zip`.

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

## App notes for agents

### Flutter apps (`im-rich-bitch-core`, `da-og-guardian`)
- Flutter 3.50.4 / Dart 3.14. Use the repo SDK: `export PATH="$PWD/d*JENNerate-Apps-Co/.flutter-sdk/bin:$PATH"`.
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
- Git-ignored: `d*JENNerate-Apps-Co/.flutter-sdk/`, `**/node_modules/`, `**/build/`, `**/dist/`, `x-act-le/data/`. Do not commit them.
- Screenshots belong in `previews/` and are refreshed by `tools/verify-all.mjs`.
