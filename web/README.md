# Polaris AR (Web)

A simple web page that uses your phone's camera, geolocation, and device orientation to help you point toward Polaris.

## Run locally
- Option 1: Use any static server. From repo root:
```bash
npx serve web
```
- Option 2: VS Code Live Server or Python http.server:
```bash
cd web
python -m http.server 8080
```
Then open http://localhost:8080 on your phone (same network).

## Usage
1. Open the page over HTTPS (required for camera on many browsers) or use localhost.
2. Tap Start → grant Camera and Location permissions.
3. Move the phone in a figure‑8 to calibrate the compass.
4. When your heading/altitude align with Polaris, the banner turns green.

Note: Browser sensor support varies. Chrome/Android works best. iOS Safari requires a user gesture and may show an extra permission prompt for motion sensors. 