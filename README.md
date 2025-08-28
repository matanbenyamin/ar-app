# Polaris AR (Expo)

An Android-ready Expo app that shows an overlay when your camera is pointed towards Polaris (the North Star). Uses device camera, GPS location, accelerometer, and magnetometer.

## Prerequisites
- Node.js 18+
- Android device or emulator
- Expo CLI: `npm i -g expo`
- EAS CLI (optional for builds): `npm i -g eas-cli`

## Install
```bash
npm install
```

## Run on Android (development)
```bash
npm start
```
- Press `a` to open Android.
- Or run on a physical device with Expo Go app scanning the QR code.

Note: Sensors and camera work best on a physical device.

## Build Android APK/AAB (optional)
```bash
eas build -p android
```
Follow EAS prompts to configure if you haven't before.

## How it works
- Computes Polaris altitude/azimuth from your GPS location and current time.
- Estimates your phone heading from magnetometer and altitude from accelerometer.
- If your device heading/altitude is close to Polaris direction, shows "Polaris in view" banner.

## Calibration Tips
- Move the phone in a figure-8 to calibrate the compass.
- Keep the phone upright in portrait; slight offsets are expected.

## Permissions
- Camera: to show preview
- Location: to compute Polaris position for your location

## Notes
- This is a simplified, low-precision implementation intended for guidance, not navigation. 