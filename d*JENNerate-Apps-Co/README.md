# D*JENNerate APPS.Co — app folder

This folder holds all four D*JENNerate APPS.Co starter apps. Each app is in its own folder.

| Folder | App | Type | Run |
| --- | --- | --- | --- |
| `im-rich-bitch-core/` | I.M R.I.C.H Bit.C.H | Flutter mining dashboard | `flutter run` |
| `da-og-guardian/` | Da OG | Flutter device dashboard | `flutter run` |
| `dead-ass-extension/` | D.E.A.D@$$ | Chrome extension (React + Tailwind) | `npm run build`, load `dist/` in Chrome |
| `x-act-le/` | X ACT LE | React + Node + SQLite web app | `npm run build && npm start` |

Each app folder has its own README with details, files and data notes. Screenshots of every app are in [`../previews/`](../previews/).

## Preview hub (one link for every app)

From the repo root:

```bash
node tools/build-all.mjs       # build all apps for the hub
node tools/hub/server.mjs      # hub on http://localhost:3000 (binds 0.0.0.0)
cd tools && npm run verify     # check all app types in Chromium
```

The dashboard at `/` links every app: `/apps/im-rich-bitch-core/`, `/apps/da-og-guardian/`, `/apps/x-act-le/` and `/apps/dead-ass-extension/`. Open the same link on dev.1, dev.2, the host desktop and phones. See [`../tools/README.md`](../tools/README.md) and [`../AGENTS.md`](../AGENTS.md).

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
cd 'd*JENNerate-Apps-Co'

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
