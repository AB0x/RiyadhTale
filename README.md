# الرياض | حكاية خالد — Android

Android build of the offline WebGL 2 game *Riyadh — Khalid's Tale*. The game runs inside a fullscreen, landscape WebView from the APK's own assets. It needs no internet.

![screenshot](screenshot.png)

## Install
Download `RiyadhTale.apk` from the latest [Release](../../releases/latest) and open it on the phone (allow "Install unknown apps" for your browser/files app). New releases install over the old one and keep your save.

## Touch controls
- **Left thumb-stick**: put your thumb anywhere on the lower-left of the screen and drag. Left/right steers; up/down drives or walks forward/back. Your thumb can wander past the ring and it keeps working.
- **Right pedals**: بنزين (gas) and فرامل/رجوع (brake, keep holding to reverse). Slide between them without lifting your finger.
- **Tilt steering (optional)**: tap **ميلان** to turn it on or off. Hold the phone like a steering wheel. A small tilt steers gently, a bigger tilt steers fully. Off by default; your choice is remembered.
- Drag anywhere else on the screen to look around. Tap the minimap to open the map.
- Bottom row: انزل (F), الجوال (P), تفاعل (E), فرامل handbrake (Space), N nitro, camera (V).
- Upper rows: جري Shift, طلعات B, أنوار L, بوق H, دبل X, دفلوك Z, خلف C, لكمة J, الخريطة Esc, ميلان tilt.
- Phone **Back** button = Esc (map / close menu or dialog). A Bluetooth/USB keyboard also works.

## How it's built
- `app/src/main/assets/index.html` is the game. It is generated from `tools/Riyadh-original.html` by `tools/patch.py`, which adds the Android touch controls from `tools/controls.js` and `tools/controls.css`:
  `python3 tools/patch.py tools/Riyadh-original.html app/src/main/assets/index.html`
- Every push to `main` builds a signed APK with GitHub Actions and publishes it as a release.
- `keystore/riyadhtale.jks` is a hobby signing key committed on purpose so every build can update the installed app. Don't reuse it for anything published to a store.

## Requirements
Android 8.0+ with an up-to-date Android System WebView / Chrome (WebGL 2). Lower graphics quality from the in-game settings on weaker phones.
