# VAULTPULSE

Productivity app in the D*JENNerate APPS.Co 20X suite. It mirrors WhatsApp.

- **UI:** Stealth Capsule Stream
- **Hook:** Offline Mesh-Relay + Slide-to-Burn + 1% Escrow
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Productivity` / `05-VAULTPULSE`

## Run

```bash
node tools/build-all.mjs vaultpulse   # from the repo root
node tools/hub/server.mjs          # open /apps/vaultpulse/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
