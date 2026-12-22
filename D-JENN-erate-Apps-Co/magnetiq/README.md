# MAGNETIQ

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors Tinder.

- **UI:** Gravity-Well Radar
- **Hook:** 5-Min AI Banter Test + D.E.A.D@$$ Verified
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `08-MAGNETIQ`

## Run

```bash
node tools/build-all.mjs magnetiq   # from the repo root
node tools/hub/server.mjs          # open /apps/magnetiq/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
