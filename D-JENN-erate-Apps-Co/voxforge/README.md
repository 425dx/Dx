# VOXFORGE

AI app in the D*JENNerate APPS.Co 20X suite. It mirrors ElevenLabs.

- **UI:** Harmonic Pitch-Ribbon Console
- **Hook:** Zero-Credit Local Synth & Voice-Design Lab
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `AI` / `15-VOXFORGE`

## Run

```bash
node tools/build-all.mjs voxforge   # from the repo root
node tools/hub/server.mjs          # open /apps/voxforge/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
