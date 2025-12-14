# Quick APK Build Guide

## 🚀 Fastest Way to Build APK

### Option 1: Using the Build Script (Easiest)

Simply double-click `build-apk.bat` and follow the prompts!

```bash
# Or run from command line:
build-apk.bat
```

---

### Option 2: Manual EAS Build (Recommended)

```bash
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login to Expo
eas login

# 3. Build APK locally
eas build --platform android --profile preview --local

# Or build on Expo servers (faster, no local setup needed)
eas build --platform android --profile preview
```

**Download APK from the link provided after build completes!**

---

### Option 3: Local Gradle Build

```bash
# 1. Prebuild Android project
npx expo prebuild --platform android

# 2. Build APK
cd android
gradlew.bat assembleRelease

# 3. Find APK at:
# android\app\build\outputs\apk\release\app-release.apk
```

---

## 📋 Prerequisites

### Required:
- ✅ Node.js (v18+)
- ✅ npm or yarn

### For Local Builds (Option 3):
- ✅ Java JDK 17
- ✅ Android Studio with Android SDK
- ✅ ANDROID_HOME environment variable set

---

## 🎯 Recommended: EAS Build

**Why EAS?**
- ✅ No Android Studio needed
- ✅ No Java/SDK setup required
- ✅ Builds in the cloud
- ✅ Fastest and easiest
- ✅ Works on any computer

**Steps:**
1. Run: `npm install -g eas-cli`
2. Run: `eas login` (create free account if needed)
3. Run: `eas build --platform android --profile preview`
4. Wait 5-10 minutes
5. Download APK from provided link!

---

## 📱 Install APK on Phone

### Method 1: Direct Download
1. Build completes → Get download link
2. Open link on your phone
3. Download APK
4. Install (allow unknown sources if prompted)

### Method 2: USB Transfer
1. Connect phone to computer via USB
2. Copy APK to phone storage
3. Open file manager on phone
4. Tap APK file → Install

### Method 3: ADB Install
```bash
adb install path/to/app-release.apk
```

---

## 🐛 Troubleshooting

### "eas: command not found"
```bash
npm install -g eas-cli
```

### "ANDROID_HOME not set"
Only needed for local builds. Use EAS instead!

### "Java not found"
Only needed for local builds. Use EAS instead!

### Build fails
```bash
# Clear cache and retry
npm cache clean --force
rm -rf node_modules
npm install
```

---

## 📦 Build Outputs

### EAS Build
- Download link provided in terminal
- Also available at: https://expo.dev/accounts/[your-account]/projects/swechapp/builds

### Local Build
- **Debug APK**: `android/app/build/outputs/apk/debug/app-debug.apk`
- **Release APK**: `android/app/build/outputs/apk/release/app-release.apk`

---

## ⚡ Quick Commands

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build APK (EAS - Recommended)
eas build --platform android --profile preview

# Build APK (Local)
npx expo prebuild --platform android
cd android && gradlew.bat assembleRelease

# Run on connected device
npm run android
```

---

## 📞 Need Help?

1. Check `BUILD_APK_GUIDE.md` for detailed instructions
2. Visit: https://docs.expo.dev/build/setup/
3. Expo Discord: https://chat.expo.dev/

---

**Happy Building! 🎉**
