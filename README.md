# الرياض | حكاية خالد — Android

Android build of the offline WebGL 2 game *Riyadh — Khalid's Tale*. The game runs inside a fullscreen, landscape WebView from the APK's own assets. It needs no internet.

![screenshot](screenshot.png)

## Install
Download `RiyadhTale.apk` from the latest [Release](../../releases/latest) and open it on the phone (allow "Install unknown apps" for your browser/files app). New releases install over the old one and keep your save.

## Touch controls
- **Left thumb-stick**: put your thumb anywhere on the lower-left and drag. While driving, steering is proportional: a small push turns a little, a full push turns fully. Up/down drives or walks.
- **Steering sensitivity**: المزيد ⋯ → **المقود** cycles منخفضة / متوسطة / عالية (default متوسطة, remembered). It applies to the stick and to tilt.
- **Right pedals**: بنزين (gas) and فرامل/رجوع (brake, hold to reverse). Slide between them without lifting your finger.
- **Tilt steering (optional)**: tap **ميلان** to turn it on or off. Off by default; remembered.
- **للطريق ⟲** (top left): puts your car back on the nearest road lane, upright and stopped. Keeps your damage, money and mission.
- Row 1: انزل (F), الجوال (P), تفاعل (E), فرامل handbrake (Space), N nitro, camera (V).
- Row 2: جري (Shift), بوق (H), أنوار (L), ميلان, **المزيد ⋯** which opens: طلعات (B), الخريطة (Esc), دبل (X), دفلوك (Z), نظرة للخلف (C), لكمة (J), **الموسيقى** on/off, **المقود** sensitivity.
- Drag anywhere else to look around. Tap the minimap to open the map. Phone **Back** = Esc.

## Breakables
Street palms and lamp/traffic poles fall over when you hit them above about 12 km/h. A hit does little damage to the car. They grow back about 75 seconds later, once you're out of sight.

## How it's built
- `app/src/main/assets/index.html` is the game. It is generated from `tools/Riyadh-original.html` by `tools/patch.py`, which adds the Android touch controls (`tools/controls.js`, `tools/controls.css`) and breakable palms (`tools/breakables.js`):
  `python3 tools/patch.py tools/Riyadh-original.html app/src/main/assets/index.html`
- Every push to `main` builds a signed APK with GitHub Actions and publishes it as a release.
- `keystore/riyadhtale.jks` is a hobby signing key committed on purpose so every build can update the installed app. Don't reuse it for anything published to a store.

## Requirements
Android 8.0+ with an up-to-date Android System WebView / Chrome (WebGL 2). Lower graphics quality from the in-game settings on weaker phones.
