# SPLICEKINETIX

Productivity app in the D*JENNerate APPS.Co 20X suite. It mirrors CapCut.

- **UI:** Magnetic Beat-Blade
- **Hook:** Zero-Watermark 4K + Viral Hook Analyzer
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Productivity` / `10-SPLICEKINETIX`

## Run

```bash
node tools/build-all.mjs splicekinetix   # from the repo root
node tools/hub/server.mjs          # open /apps/splicekinetix/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
