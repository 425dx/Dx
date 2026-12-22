# brand/

Company brand assets for the first screen (splash) of every app.

## Add the logo or video here

Put the file from Google Drive in this folder with one of these names:

- `logo.png` — company logo image (PNG). Shown for about 2.4 seconds, then the app fades in.
- `intro.mp4` — company logo video (H.264 MP4, no sound needed). Plays muted, then the app fades in. If it is missing or cannot play, the app falls back to `logo.png`, then to the built-in "DJ" mark.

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

- The logo image is used by the Flutter apps (`logo.png`) and all web screens.
- Video playback on web (preview hub and X ACT LE) works with `intro.mp4`. The Flutter apps show `logo.png`; to play a video inside the Flutter apps, the `video_player` package is needed. Ask the agent to add it when the video is here.
- Do not commit large video files to git if you do not want the repo size to grow.
