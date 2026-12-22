# KAIJUVISION

Entertainment app in the D*JENNerate APPS.Co 20X suite. It mirrors Crunchyroll.

- **UI:** Manga-Panel Kinetic Deck
- **Hook:** Tap-to-Translate Japanese Slang & Sakuga Scrubber
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Entertainment` / `19-KAIJUVISION`

## Run

```bash
node tools/build-all.mjs kaijuvision   # from the repo root
node tools/hub/server.mjs          # open /apps/kaijuvision/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
