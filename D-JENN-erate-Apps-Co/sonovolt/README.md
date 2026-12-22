# SONOVOLT

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors Spotify.

- **UI:** Turntable-Synth Horizon
- **Hook:** Real-Time AI 4-Stem Splitter + Crossfader
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `06-SONOVOLT`

## Run

```bash
node tools/build-all.mjs sonovolt   # from the repo root
node tools/hub/server.mjs          # open /apps/sonovolt/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
