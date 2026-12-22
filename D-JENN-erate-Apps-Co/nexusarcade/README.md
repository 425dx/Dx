# NEXUSARCADE

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors Roblox / MONOPOLY GO!.

- **UI:** Holographic Dice & World Forge
- **Hook:** 85% Creator World-Share + Zero Pay-to-Win Gate
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `20-NEXUSARCADE`

## Run

```bash
node tools/build-all.mjs nexusarcade   # from the repo root
node tools/hub/server.mjs          # open /apps/nexusarcade/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
