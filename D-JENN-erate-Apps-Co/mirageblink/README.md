# MIRAGEBLINK

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors Snapchat.

- **UI:** AR Visor HUD
- **Hook:** Gesture Filters + Persistent Geo-AR Drops
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `07-MIRAGEBLINK`

## Run

```bash
node tools/build-all.mjs mirageblink   # from the repo root
node tools/hub/server.mjs          # open /apps/mirageblink/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
