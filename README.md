# D*JENNerate APPS.Co — Master Enterprise Repository

Welcome to the official production repository for **D*JENNerate APPS.Co**. This repository serves as a centralized hub housing the core software architecture, user interfaces, and automated backend routing models for our signature product line. All creations contained herein are the exclusive intellectual property of David Jennings, operating under 100% Sole Proprietorship.

## 📂 Repository Structure

All applications live in the parent folder `D-JENN-erate-Apps-Co/`. The name uses only letters and hyphens, so it is safe on Windows, macOS and Linux.

```text
D-JENN-erate-Apps-Co/
├── im-rich-bitch-core/     I.M R.I.C.H Bit.C.H  (Flutter)
├── dead-ass-extension/     D.E.A.D@$$           (Chrome extension, React + Tailwind)
├── da-og-guardian/         Da OG                (Flutter)
├── x-act-le/               X ACT LE             (React + Node + SQLite)
├── cognivolt/ ...         20X suite apps (20 static HTML apps from Drive)
├── scripts/install-flutter.sh
├── .flutter-version        pinned Flutter version: 3.50.4
├── .fvmrc                  same pin for FVM users
└── .flutter-sdk/           local Flutter SDK (ignored by git)
tools/                      preview hub, build and verify scripts
tools/hub/server.mjs        serves every app from one port
previews/                   screenshots of every app
AGENTS.md                   how agents build, preview and verify each app type
```

Every app folder has its own README with files, data and run steps. The SDK folder `.flutter-sdk/` and build output are not committed.

### 1. 🪙 im-rich-bitch-core/
*   **Product Name:** Internet Mining's Regulator Integration Coin Hub for Bit Coin Holders (`I.M R.I.C.H Bit.C.H`)
*   **Architecture:** Cross-platform Flutter app (starter, `v0.1.0`).
*   **Core Logic:** Mining dashboard starter. Shows hashrate, shares and uptime (sample data for now) and keeps a list of your own public wallet addresses. Fee: 0%. It does not watch or change other people's transactions, holds no keys and moves no coins.

### 2. 💀 dead-ass-extension/
*   **Product Name:** Dodge Emulated Assumed Dangerous ASSociations (`D.E.A.D**@$$`) — *The Dummy Association Dissolver*
*   **Architecture:** React/Tailwind CSS web extension module (Manifest V3 starter, `v0.1.0`).
*   **Core Logic:** You add the email addresses you want to watch. The extension checks the page you are on and shows a small banner and a badge if one of those addresses appears. All checks stay on your device. No scraping daemon and no network calls.

### 3. 🐶 da-og-guardian/
*   **Product Name:** D*JENNerate Apps Optimized Guardian (`Da OG`)
*   **Architecture:** Flutter IoT device dashboard (starter, `v0.1.0`).
*   **Core Logic:** Lists cameras, GPS trackers, Bluetooth beacons and RF sensors with status and last seen (sample devices for now). Camera streams, live tracking and premium billing are not connected yet. No bank details are stored.

### 4. 📱 x-act-le/
*   **Product Name:** X ACT LE
*   **Architecture:** Neo-minimalist mobile web shell (React + Node + SQLite, starter, `v0.1.0`).
*   **Core Logic:** Phone-shaped shell that creates tenants and adds or removes members per tenant. The server stores data in SQLite and keeps each tenant's members separate.

---

## 🧰 Flutter setup

The two Flutter apps need **Flutter 3.50.4** (Dart 3.14). The version is pinned in `D-JENN-erate-Apps-Co/.flutter-version`.
The SDK is installed in `D-JENN-erate-Apps-Co/.flutter-sdk/`. That folder is ignored by git, so install it again on a new machine:

```bash
cd D-JENN-erate-Apps-Co
./scripts/install-flutter.sh
export PATH="$PWD/.flutter-sdk/bin:$PATH"
flutter --version
```

## 🖥️ Preview hub (all apps on one link)

The repo has one preview address for every app. The hub serves the dashboard and all 24 apps from a single port (default 3000, listens on `0.0.0.0`).

```bash
./tools/setup-tools.sh            # once: Flutter 3.50.4, npm packages, Playwright Chromium, build all
node tools/build-all.mjs          # rebuild all apps for the hub
node tools/hub/server.mjs         # start the hub: http://localhost:3000
cd tools && npm run verify        # check every app type in Chromium, refresh previews/
```

| Route | App |
| --- | --- |
| `/` | Hub dashboard: one card per app, copy link, network addresses |
| `/apps/im-rich-bitch-core/` | I.M R.I.C.H Bit.C.H (Flutter web build) |
| `/apps/da-og-guardian/` | Da OG (Flutter web build) |
| `/apps/x-act-le/` | X ACT LE (React shell; API proxied at `/apps/x-act-le/api/...`) |
| `/apps/dead-ass-extension/` | D.E.A.D@$$ install guide + zip download (extensions cannot run inside a web page) |
| `/apps/<slug>/` | 20X suite apps (20 static web apps: COGNIVOLT, VOLTREEL, CATHODIX, and 17 more) |
| `/api/hub/status` | App status and access URLs (JSON) |
| `/brand/<file>` | Company logo or intro video from `D-JENN-erate-Apps-Co/brand/` |

Open the same link on dev.1, dev.2, the host desktop and phones. The hub is responsive, so it works on small screens. On a local network, the hub prints and shows its network links. On the Freebuff cloud, use the preview panel link; it works on any device with internet access.

Every app shows the company brand screen first when it opens. Put the company logo (`logo.png`) or intro video (`intro.mp4`) from Google Drive in `D-JENN-erate-Apps-Co/brand/`, then run `node tools/build-all.mjs`. Details: [`D-JENN-erate-Apps-Co/brand/README.md`](D-JENN-erate-Apps-Co/brand/README.md).

Start up and agent notes: see [`AGENTS.md`](AGENTS.md).

## 🚀 Quick Deployment Guide

To run any project, go to its folder inside `D-JENN-erate-Apps-Co`:

```bash
cd D-JENN-erate-Apps-Co
export PATH="$PWD/.flutter-sdk/bin:$PATH"

# Flutter apps
(cd im-rich-bitch-core && flutter pub get && flutter run)   # Chrome, Android or iOS
(cd da-og-guardian && flutter pub get && flutter run)
flutter build web                                            # optional web build

# Chrome extension
(cd dead-ass-extension && npm install && npm run build)      # load dist/ unpacked in Chrome

# X ACT LE standalone
(cd x-act-le && npm install && npm run build && npm start)   # open http://localhost:3000
```

To run every app together on one link, use the preview hub above instead.

## 📜 Licensing & Ownership Manifest
Copyright (c) 2026 D*JENNerate APPS.Co. All rights reserved.
All code structures, transactional parameters, and compiled assets are locked and protected against unauthorized exploitation.
