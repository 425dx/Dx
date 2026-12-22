# PRISMATIX

AI app in the D*JENNerate APPS.Co 20X suite. It mirrors Canva AI.

- **UI:** Vector Alchemy Studio
- **Hook:** 1-Click Aspect Morph + Commercial SVG Export
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `AI` / `14-PRISMATIX`

## Run

```bash
node tools/build-all.mjs prismatix   # from the repo root
node tools/hub/server.mjs          # open /apps/prismatix/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
