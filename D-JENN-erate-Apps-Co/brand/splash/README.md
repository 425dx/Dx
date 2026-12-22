# brand/splash/ — default D*JENNerate splash template

This folder is the **single source of truth** for the first screen of every app in this repo, existing and future.

## The rule

Every app in `D-JENN-erate-Apps-Co/` must show the D*JENNerate brand splash first when it opens:

1. It plays `brand/intro.mp4` (the D*JENNerate animation), muted. The splash ends when the video ends (about 10 s) or when the user clicks or taps it.
2. If the video is missing or cannot play, it shows `brand/logo.png` (the D*JENNerate emblem) for about 2.4 s.
3. If the logo is also missing, it shows the built-in "DJ" mark for about 2 s.
4. It fades into the app. No app may start on a different first screen without the user's approval.

Do **not** edit the copy of the splash inside an app. Edit the template here, then run:

```bash
node tools/build-all.mjs
```

`build-all.mjs` discovers every app folder, copies `brand/logo.png` and `brand/intro.mp4` into it, syncs the template into it, and builds it.

## Template files

| Folder | For | Files |
| --- | --- | --- |
| `flutter/` | Flutter apps | `brand_splash.dart` → synced to every Flutter app as `lib/widgets/brand_splash.dart` |
| `web/` | React web apps | `BrandSplash.jsx` + `brand-splash.css` → synced to `src/` of React apps that have `src/BrandSplash.jsx` |
| `web-static/` | Plain HTML pages | `splash.html` snippet + `brand-splash.js`; use `web/brand-splash.css` |

## Add the splash to a new Flutter app

1. Create the app in `D-JENN-erate-Apps-Co/<slug>/` with a `pubspec.yaml`.
2. Add dependencies and the brand asset entry:

   ```yaml
   dependencies:
     video_player: ^2.14.1
     material_ui: ^1.1.0
   flutter:
     uses-material-design: true
     assets:
       - assets/brand/
   ```

3. In `lib/main.dart`, wrap the first screen:

   ```dart
   home: const BrandGate(
     appName: 'Your App Name',
     child: YourHomeWidget(),
   ),
   ```

   and import `widgets/brand_splash.dart`.
4. Run `node tools/build-all.mjs`. The template lands in `lib/widgets/brand_splash.dart`; do not edit that copy.

## Add the splash to a new React web app

1. Create the app in `D-JENN-erate-Apps-Co/<slug>/` with `package.json` (a `build` script that writes to `dist/`) and a `public/` folder. Vite is the expected setup.
2. Create an empty placeholder `src/BrandSplash.jsx`. `build-all.mjs` fills it (and `src/brand-splash.css`) from the template.
3. Render it before the app UI:

   ```jsx
   import BrandSplash from './BrandSplash.jsx';

   const [introDone, setIntroDone] = useState(false);

   return (
     <>
       {!introDone && <BrandSplash appName="Your App Name" onDone={() => setIntroDone(true)} />}
       <YourApp />
     </>
   );
   ```

4. Run `node tools/build-all.mjs`. The brand files are copied to `public/brand/`, so Vite puts them in `dist/brand/`.

## Add the splash to a plain HTML app

Copy the block in `web-static/splash.html` first inside `<body>`, load `web/brand-splash.css`, `web-static/brand-splash.js`, and serve `brand/intro.mp4` and `brand/logo.png` under `brand/` next to the page. Set `data-app` to the app name.

## Check the rule

```bash
cd tools && npm run verify
```

The check **brand splash rule** fails if `brand/intro.mp4` or `brand/logo.png` is missing, if any app uses a splash copy that differs from this template, if an app does not show the splash, or if a built app does not bundle the brand files.
