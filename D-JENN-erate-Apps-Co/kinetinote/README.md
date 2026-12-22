# KINETINOTE

Productivity app in the D*JENNerate APPS.Co 20X suite. It mirrors Notion AI.

- **UI:** Tactile Spatial Corkboard
- **Hook:** Local-First Encrypted Markdown + Auto-Task Bundler
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Productivity` / `13-KINETINOTE`

## Run

```bash
node tools/build-all.mjs kinetinote   # from the repo root
node tools/hub/server.mjs          # open /apps/kinetinote/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
