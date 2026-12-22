# D.E.A.D@$$ — Duplicate Email Alarm (`dead-ass-extension`)

Chrome extension (Manifest V3), React + Tailwind, built with Vite. Version 0.1.0.

## What it does

- You add the email addresses you want to watch in the popup.
- On each page, the content script looks for those addresses in the page text.
- If one is found, a small banner appears at the top right and the toolbar badge shows the match count.
- Everything stays in `chrome.storage.local` on your device. There are no network requests and no scraping daemon.

## Permissions

- `storage` - keep the watch list on the device.
- `activeTab` - let the popup ask the current tab for matches.
- Content script runs on `<all_urls>` to check page text.

## Build

```bash
cd dead-ass-extension
npm install
npm run build          # output in dist/
```

## Preview and download

From the repo preview hub (`node tools/hub/server.mjs`), open `/apps/dead-ass-extension/` for install steps, screenshots and a zip download of `dist/`. An extension cannot run inside a web page, so the hub shows a guide instead of trying to embed the popup. `cd tools && npm run verify` loads the extension in Chromium and checks the popup, banner and badge.

## Load in Chrome

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Click "Load unpacked" and select `dead-ass-extension/dist`.
4. Open the extension popup and add an email address.
5. Open any page that shows that address. The banner and badge appear.

## Files

- `src/Popup.jsx` - popup UI (watch list and page status)
- `src/main.jsx`, `src/index.css`, `popup.html` - popup entry and Tailwind
- `public/manifest.json` - extension manifest
- `public/content.js` - page scan, banner, match report
- `public/background.js` - toolbar badge
- `public/icons/` - icon16, icon48, icon128
- `vite.config.js` - builds the popup into `dist/`

## Data

The watch list is saved under the `watchedEmails` key in `chrome.storage.local`.
To test it, make a local HTML file that shows one of your watched addresses, then open that file in Chrome.
