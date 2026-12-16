# الرياض | حكاية خالد — Android

Android build of the offline WebGL 2 game *Riyadh — Khalid's Tale*. The game runs inside a fullscreen, landscape WebView from the APK's own assets. It needs no internet.

![screenshot](screenshot.png)

## Install
Download `RiyadhTale.apk` from the latest [Release](../../releases/latest) and open it on the phone (allow "Install unknown apps" for your browser/files app). New releases install over the old one and keep your save.

## Touch controls
- ◀ ▶ steer, ▲ ▼ gas / brake-reverse, drag the screen to look around.
- Bottom row: انزل (F), الجوال (P), تفاعل (E), فرامل (Space), N nitro, camera (V).
- Upper row (added for Android): جري Shift, طلعات B, أنوار L, بوق H, دبل X, دفلوك Z, خلف C, لكمة J, الخريطة Esc.
- Phone **Back** button = Esc (map / close menu or dialog). Tap the minimap to open the map too.
- A Bluetooth/USB keyboard works with the PC keys as well.

## How it's built
- `app/src/main/assets/index.html` is the game. It is generated from `tools/Riyadh-original.html` by `tools/patch.py`, which adds the extra touch row:
  `python3 tools/patch.py tools/Riyadh-original.html app/src/main/assets/index.html`
- Every push to `main` builds a signed APK with GitHub Actions and publishes it as a release.
- `keystore/riyadhtale.jks` is a hobby signing key committed on purpose so every build can update the installed app. Don't reuse it for anything published to a store.

## Requirements
Android 8.0+ with an up-to-date Android System WebView / Chrome (WebGL 2). Lower graphics quality from the in-game settings on weaker phones.
