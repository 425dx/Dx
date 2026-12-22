# I.M R.I.C.H Bit.C.H (`im-rich-bitch-core`)

Flutter starter for a mining dashboard. Version 0.1.0.

## What it does

- Shows your hashrate, accepted and rejected shares, and uptime.
- Keeps a list of your own public Bitcoin wallet addresses on the device.
- Checks the public format of a Bitcoin address before it is added.
- Fee: 0%. The app holds no keys, sends no coins, and does not touch other people's transactions.

## Screens

- **Dashboard** - hashrate card, 12-point hashrate line, share and uptime tiles, active wallet card.
- **Wallets** - add a labelled public address, remove an address.
- **About** - what the app does and does not do, fee.

## Data

Sample values are in `lib/models.dart` (`MiningSample`).
Wallets exist in memory only and are cleared when the app closes.
To show real values, connect your own mining pool in `lib/pages/dashboard_page.dart`.

## Run

From `D-JENN-erate-Apps-Co`:

```bash
export PATH="$PWD/.flutter-sdk/bin:$PATH"
cd im-rich-bitch-core
flutter pub get
flutter run            # pick a device, for example Chrome or Android
flutter build web      # output in build/web
```

Flutter 3.50.4 (Dart 3.14.x). Imports `package:material_ui/material_ui.dart`.

## Files

- `lib/main.dart` - app shell and bottom navigation
- `lib/models.dart` - Wallet, MiningStats, sample data, address check
- `lib/pages/dashboard_page.dart` - dashboard and hashrate line
- `lib/pages/wallets_page.dart` - wallet list and form
- `lib/pages/about_page.dart` - fee and limits
- `android/`, `ios/`, `web/` - platform folders from `flutter create`
- `pubspec.yaml`, `pubspec.lock` - Dart packages
