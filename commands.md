# ONESTOP Build Commands

---

## iOS

### Development
```bash
# Install dependencies
npm install
cd ios && pod install && cd ..

# Run on iPhone
npx expo run:ios --device

# Start Metro bundler
npx expo start
```

### Production Build
```bash
npx expo run:ios --configuration Release
```

### Clear Cache
```bash
rm -rf .expo node_modules/.cache ios/build
npx expo start --clear
```

### Clear everything and install as new app
```bash
xcrun simctl shutdown all && xcrun simctl erase all
```

---

## Android

### Development
```bash
npm install
npx expo run:android --device
```

### Release APK
```bash
cd android
./gradlew assembleRelease
cd ..
# Output: android/app/build/outputs/apk/release/app-release.apk
```

### Release AAB (Play Store)
```bash
cd android
./gradlew bundleRelease
cd ..
# Output: android/app/build/outputs/bundle/release/app-release.aab
```

---

## Web

### Development
```bash
npx expo start --web --clear
```

### Production Build
```bash
npx expo export --platform web
```

---