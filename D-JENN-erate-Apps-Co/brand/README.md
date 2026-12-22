# brand/

Company brand assets for the first screen (splash) of every app. This is the default splash for all existing and future apps in this repo.

## Files

- `intro.mp4` — the D*JENNerate animation (H.264 + AAC, 1280×720, 10 s, 6.1 MB). Plays muted on every app, then the app fades in when the video ends. A click or tap skips it. Source: "Djennerate apps Co" folder in Google Drive (`Brand/intro.mp4`, 7.6 MB HEVC original). Converted to H.264 so all browsers and devices can play it.
- `logo.png` — D*JENNerate emblem (512×512 PNG). Shown for about 2.4 s when there is no video or the video cannot play. Falls back to the built-in "DJ" mark if it is also missing.
- `splash/` — the shared splash template and the rule. See `splash/README.md`.

## Do not edit the copies inside apps

`node tools/build-all.mjs` copies `logo.png` and `intro.mp4` into each app (Flutter `assets/brand/`, web `public/brand/`, preview hub serves this folder directly at `/brand/...`) and syncs the splash template from `splash/` into each app. Edit files here, then rebuild.

```bash
node tools/build-all.mjs
cd tools && npm run verify
```

`verify` fails if the brand files are missing, if an app does not use the shared splash template, or if a built app does not bundle the brand files.
