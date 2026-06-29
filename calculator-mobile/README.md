# Calculator Mobile

Android app wrapper for the calculator web UI using Capacitor.

## Build APK locally

```bash
cd calculator-mobile
npm install
npx cap add android   # first time only
npx cap sync android
cd android && ./gradlew assembleDebug
```

The debug APK is written to:

`android/app/build/outputs/apk/debug/app-debug.apk`

## Requirements

- Node.js 18+
- Java JDK 17+
- Android SDK with build-tools and platform API 34+
