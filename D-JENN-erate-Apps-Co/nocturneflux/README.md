# NOCTURNEFLUX

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors Netflix.

- **UI:** Cinematic Depth Carousel
- **Hook:** Cross-Platform Watchlist + Mood-Dial Recommender
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `17-NOCTURNEFLUX`

## Run

```bash
node tools/build-all.mjs nocturneflux   # from the repo root
node tools/hub/server.mjs          # open /apps/nocturneflux/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
