# Da OG (`da-og-guardian`)

Flutter starter for an IoT device dashboard. Version 0.1.0.

## What it does

- Lists cameras, GPS trackers, Bluetooth beacons and RF sensors.
- Shows online or offline state and last seen time.
- Device detail sheet: address, status, last seen, battery (if present). Cameras show a video placeholder.
- Plans tab: Free and Premium lists. Billing is not connected and no bank details are stored.

## What is not connected yet

- Live RTSP/ONVIF video (needs a video player plugin on a device build).
- Real GPS, Bluetooth and RF sources.
- Payments: connect a payment provider on a server before charging users.

## Data

Sample devices are in `lib/models.dart` (`sampleDevices`). Edit that list or replace it with a real source.

## Run

From `D-JENN-erate-Apps-Co`:

```bash
export PATH="$PWD/.flutter-sdk/bin:$PATH"
cd da-og-guardian
flutter pub get
flutter run
flutter build web
```

Flutter 3.50.4 (Dart 3.14.x). Imports `package:material_ui/material_ui.dart`.

## Files

- `lib/main.dart` - app shell and bottom navigation
- `lib/models.dart` - DeviceKind, Device, sample devices
- `lib/pages/devices_page.dart` - device list and detail sheet
- `lib/pages/plans_page.dart` - Free and Premium cards
- `android/`, `ios/`, `web/` - platform folders from `flutter create`
- `pubspec.yaml`, `pubspec.lock` - Dart packages
