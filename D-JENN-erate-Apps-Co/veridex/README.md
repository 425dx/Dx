# VERIDEX

AI app in the D*JENNerate APPS.Co 20X suite. It mirrors Perplexity.

- **UI:** Citation Constellation Web
- **Hook:** Adversarial Fact-Check + Dissenting Source Radar
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `AI` / `12-VERIDEX`

## Run

```bash
node tools/build-all.mjs veridex   # from the repo root
node tools/hub/server.mjs          # open /apps/veridex/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
