# SHARDVAULT

Productivity app in the D*JENNerate APPS.Co 20X suite. It mirrors Dropbox / Google One.

- **UI:** Zero-Knowledge Crystal Matrix
- **Hook:** Client-Side AES Shard Splitting + Checksum Proof
- **Source:** Google Drive folder `D*JENNerate Apps.Co` / `Productivity` / `16-SHARDVAULT`

## Run

```bash
node tools/build-all.mjs shardvault   # from the repo root
node tools/hub/server.mjs          # open /apps/shardvault/
```

The app is plain HTML in `src/app.html`. The build inlines the shared D*JENNerate splash from `src/` (synced from `brand/splash/`) and copies `brand/logo.png` + `brand/intro.mp4` into `dist/brand/`.

`LAUNCH_KIT.md` is the launch kit from Drive.
