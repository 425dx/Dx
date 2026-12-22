# VOLTREEL

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors TikTok.

- **UI:** Magnetic Split-Prism Feed
- **Hook:** 1-Tap Stem Remix + 85% Creator Rev-Share
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `02-VOLTREEL`

## Run

```bash
node tools/build-all.mjs voltreel   # from the repo root
node tools/hub/server.mjs          # open /apps/voltreel/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
