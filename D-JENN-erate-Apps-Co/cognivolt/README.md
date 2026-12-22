# COGNIVOLT

AI app in the D*JENNerate APPS.Co 20X suite. It mirrors ChatGPT.

- **UI:** Neural Orbital Console
- **Hook:** 3-Agent Swarm Mode + Encrypted Graph Export
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `AI` / `01-COGNIVOLT`

## Run

```bash
node tools/build-all.mjs cognivolt   # from the repo root
node tools/hub/server.mjs          # open /apps/cognivolt/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
