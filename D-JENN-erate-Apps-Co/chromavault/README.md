# CHROMAVAULT

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors Instagram.

- **UI:** Liquid-Glass Bento Mosaic
- **Hook:** Chronological Toggle + 1-Tap LUT Shop
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `04-CHROMAVAULT`

## Run

```bash
node tools/build-all.mjs chromavault   # from the repo root
node tools/hub/server.mjs          # open /apps/chromavault/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
