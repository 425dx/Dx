# brand/

Company brand assets for the first screen (splash) of every app.

## Add the logo or video here

Put the file from Google Drive in this folder with one of these names:

- `intro.mp4` — company intro video (H.264 MP4, no sound needed). Plays muted on every app (preview hub, X ACT LE and both Flutter apps), then the app fades out of the splash. If it is missing or cannot play, the app falls back to `logo.png`, then to the built-in "DJ" mark.
- `logo.png` — company logo image (PNG). Shown for about 2.4 seconds when there is no video, then the app fades in.

Then rebuild:

```bash
node tools/build-all.mjs
```

`build-all.mjs` copies `logo.png` / `intro.mp4` into each app:

- `im-rich-bitch-core/assets/brand/` and `da-og-guardian/assets/brand/` (bundled Flutter assets)
- `x-act-le/public/brand/` (Vite public folder)
- The preview hub serves this folder directly at `/brand/...`

## Current state

No logo or video file is in this folder yet. Every app shows the built-in "DJ" mark and the company name until the file is added.

## Notes

- Video playback uses the `video_player` package in the Flutter apps and a plain HTML video element on the web screens.
- A tap or click skips the splash at any time.
- Do not commit large video files to git if you do not want the repo size to grow.
