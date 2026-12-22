# MYTHOSBOX

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors Disney+.

- **UI:** Storybook Vault Portal
- **Hook:** Live Family Lore & Interactive Trivia Sync
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `18-MYTHOSBOX`

## Run

```bash
node tools/build-all.mjs mythosbox   # from the repo root
node tools/hub/server.mjs          # open /apps/mythosbox/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
