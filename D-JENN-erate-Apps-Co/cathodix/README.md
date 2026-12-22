# CATHODIX

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors YouTube.

- **UI:** Zero-Gravity Theatre Deck
- **Hook:** Native AI Sponsor-Skip + Synced Watch-Party
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `03-CATHODIX`

## Run

```bash
node tools/build-all.mjs cathodix   # from the repo root
node tools/hub/server.mjs          # open /apps/cathodix/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
