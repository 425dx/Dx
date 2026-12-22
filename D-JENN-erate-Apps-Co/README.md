# D*JENNerate APPS.Co — app folder

This folder holds the D*JENNerate APPS.Co apps. Each app is in its own folder.

| Folder | App | Type | Run |
| --- | --- | --- | --- |
| `im-rich-bitch-core/` | I.M R.I.C.H Bit.C.H | Flutter mining dashboard | `flutter run` |
| `da-og-guardian/` | Da OG | Flutter device dashboard | `flutter run` |
| `dead-ass-extension/` | D.E.A.D@$$ | Chrome extension (React + Tailwind) | `npm run build`, load `dist/` in Chrome |
| `x-act-le/` | X ACT LE | React + Node + SQLite web app | `npm run build && npm start` |

## 20X suite apps (static web apps)

These 20 apps come from the Google Drive folder `D*JENNerate Apps.Co`. Each folder holds `src/app.html` (plain HTML, unmodified from Drive), `LAUNCH_KIT.md` and `hub.json`. Each has a `build.mjs` that adds the D*JENNerate splash first and copies `public/` into `dist/`.

| Folder | App | Tag | Source folder |
| --- | --- | --- | --- |
| `cognivolt/` | COGNIVOLT | AI app | AI / 01 |
| `voltreel/` | VOLTREEL | Entertainment app | Entertainment / 02 |
| `cathodix/` | CATHODIX | Entertainment app | Entertainment / 03 |
| `chromavault/` | CHROMAVAULT | Entertainment app | Entertainment / 04 |
| `vaultpulse/` | VAULTPULSE | Productivity app | Productivity / 05 |
| `sonovolt/` | SONOVOLT | Entertainment app | Entertainment / 06 |
| `mirageblink/` | MIRAGEBLINK | Entertainment app | Entertainment / 07 |
| `magnetiq/` | MAGNETIQ | Entertainment app | Entertainment / 08 |
| `glottpulse/` | GLOTTPULSE | Productivity app | Productivity / 09 |
| `splicekinetix/` | SPLICEKINETIX | Productivity app | Productivity / 10 |
| `artifexium/` | ARTIFEXIUM | AI app | AI / 11 |
| `veridex/` | VERIDEX | AI app | AI / 12 |
| `kinetinote/` | KINETINOTE | Productivity app | Productivity / 13 |
| `prismatix/` | PRISMATIX | AI app | AI / 14 |
| `voxforge/` | VOXFORGE | AI app | AI / 15 |
| `shardvault/` | SHARDVAULT | Productivity app | Productivity / 16 |
| `nocturneflux/` | NOCTURNEFLUX | Entertainment app | Entertainment / 17 |
| `mythosbox/` | MYTHOSBOX | Entertainment app | Entertainment / 18 |
| `kaijuvision/` | KAIJUVISION | Entertainment app | Entertainment / 19 |
| `nexusarcade/` | NEXUSARCADE | Entertainment app | Entertainment / 20 |

Each app folder has its own README with details, files and data notes. Screenshots of every app are in [`../previews/`](../previews/).

## Preview hub (one link for every app)

From the repo root:

```bash
node tools/build-all.mjs       # build all apps for the hub
node tools/hub/server.mjs      # hub on http://localhost:3000 (binds 0.0.0.0)
cd tools && npm run verify     # check all app types in Chromium
```

The dashboard at `/` links every app. Each app has a route at `/apps/<folder>/`. Open the same link on dev.1, dev.2, the host desktop and phones. See [`../tools/README.md`](../tools/README.md) and [`../AGENTS.md`](../AGENTS.md).

## Add a new app

Make a new folder in this folder. Add `package.json` for a web app, `pubspec.yaml` for a Flutter app, `public/manifest.json` for a Chrome extension, or `server/index.js` for a web app with its own API. Run `node tools/build-all.mjs` and restart the hub.

The hub finds the folder by itself. The new app gets a card on the dashboard and a route at `/apps/<folder>/`. You do not edit the hub.

To set the card, add an optional `hub.json` in the app folder:

```json
{ "name": "My App", "tag": "Web app", "blurb": "One short line.", "icon": "★", "accent": "#f7931a", "preview": "/previews/my-app.png", "open": "Open" }
```

Without `hub.json`, the hub uses the app name from the splash code and simple defaults. Every app also needs the D*JENNerate splash first. See [`../AGENTS.md`](../AGENTS.md).

## Flutter 3.50.4 for this repo

The Flutter version is pinned in `.flutter-version` (and `.fvmrc`).
The SDK is installed in `.flutter-sdk/` (ignored by git and not committed).
If the folder is missing, install it again:

```bash
./scripts/install-flutter.sh
```

Use it from this folder:

```bash
export PATH="$PWD/.flutter-sdk/bin:$PATH"
cd im-rich-bitch-core && flutter run
```

The two Flutter apps use Dart 3.14 and `package:material_ui/material_ui.dart`, the Material library in Flutter 3.50.

## Other tools

- Node.js 24 (includes `node:sqlite`, used by X ACT LE).
- Chrome or Chromium to load the extension.

## Quick start for every app

```bash
cd D-JENN-erate-Apps-Co

# Flutter apps
export PATH="$PWD/.flutter-sdk/bin:$PATH"
(cd im-rich-bitch-core && flutter pub get && flutter run)
(cd da-og-guardian && flutter pub get && flutter run)

# Chrome extension
(cd dead-ass-extension && npm install && npm run build)   # then load dist/ unpacked in Chrome

# X ACT LE
(cd x-act-le && npm install && npm run build && npm start)  # open http://localhost:3000
```

## Ownership

Copyright (c) 2026 D*JENNerate APPS.Co. All rights reserved.
