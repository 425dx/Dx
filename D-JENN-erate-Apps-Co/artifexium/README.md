# ARTIFEXIUM

AI app in the D*JENNerate APPS.Co 20X suite. It mirrors Claude.

- **UI:** Split-Cortex Loom
- **Hook:** Zero-Limit Context Folding + Live Artifact Export
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `AI` / `11-ARTIFEXIUM`

## Run

```bash
node tools/build-all.mjs artifexium   # from the repo root
node tools/hub/server.mjs          # open /apps/artifexium/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
