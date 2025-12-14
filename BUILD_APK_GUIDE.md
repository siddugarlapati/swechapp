# Build APK Locally - Swechapp

## Prerequisites

Before building, ensure you have:

1. **Node.js** (v18 or higher)
2. **Java Development Kit (JDK)** - Version 17 or 11
3. **Android Studio** with Android SDK
4. **Environment Variables** set up

---

## Step 1: Install Java JDK

### Windows
```bash
# Download and install JDK 17 from:
# https://www.oracle.com/java/technologies/downloads/#java17

# Or use Chocolatey:
choco install openjdk17

# Verify installation:
java -version
```

### Set JAVA_HOME
```bash
# Add to System Environment Variables:
JAVA_HOME=C:\Program Files\Java\jdk-17
```

---

## Step 2: Install Android Studio & SDK

1. **Download Android Studio**: https://developer.android.com/studio
2. **Install Android SDK** through Android Studio:
   - Open Android Studio
   - Go to: Tools → SDK Manager
   - Install:
     - Android SDK Platform 33 (or latest)
     - Android SDK Build-Tools
     - Android SDK Command-line Tools
     - Android Emulator

3. **Set Environment Variables**:
```bash
ANDROID_HOME=C:\Users\YOUR_USERNAME\AppData\Local\Android\Sdk
```

4. **Add to PATH**:
```bash
%ANDROID_HOME%\platform-tools
%ANDROID_HOME%\tools
%ANDROID_HOME%\tools\bin
```

---

## Step 3: Verify Setup

```bash
# Check Java
java -version

# Check Android SDK
adb version

# Check environment variables
echo %ANDROID_HOME%
echo %JAVA_HOME%
```

---

## Step 4: Prepare the Project

```bash
# Navigate to swechapp directory
cd swechapp

# Install dependencies
npm install

# or
yarn install
```

---

## Step 5: Configure app.json

The app.json should have proper Android configuration:

```json
{
  "expo": {
    "name": "Swecha Corpus",
    "slug": "swechapp",
    "version": "1.0.0",
    "android": {
      "package": "org.swecha.corpus",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "permissions": [
        "CAMERA",
        "RECORD_AUDIO",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION"
      ]
    }
  }
}
```

---

## Step 6: Build APK (Method 1 - EAS Build - Recommended)

### Install EAS CLI
```bash
npm install -g eas-cli
```

### Login to Expo
```bash
eas login
```

### Configure EAS
```bash
eas build:configure
```

### Build APK
```bash
# Build APK for local installation
eas build --platform android --profile preview --local

# Or build on Expo servers (faster)
eas build --platform android --profile preview
```

---

## Step 7: Build APK (Method 2 - Local Build with Expo)

### Prebuild Android Project
```bash
npx expo prebuild --platform android
```

### Build with Gradle
```bash
cd android
./gradlew assembleRelease

# On Windows:
gradlew.bat assembleRelease
```

### Find APK
The APK will be at:
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## Step 8: Build APK (Method 3 - Development Build)

### Create Development Build
```bash
npx expo run:android
```

This will:
1. Build the Android project
2. Install on connected device/emulator
3. Start the development server

---

## Step 9: Install APK on Device

### Via USB
```bash
# Enable USB debugging on your Android device
# Connect device via USB

# Install APK
adb install path/to/app-release.apk
```

### Via File Transfer
1. Copy APK to device
2. Open file manager on device
3. Tap APK file
4. Allow installation from unknown sources
5. Install

---

## Troubleshooting

### Error: JAVA_HOME not set
```bash
# Set JAVA_HOME environment variable
setx JAVA_HOME "C:\Program Files\Java\jdk-17"
```

### Error: Android SDK not found
```bash
# Set ANDROID_HOME
setx ANDROID_HOME "C:\Users\YOUR_USERNAME\AppData\Local\Android\Sdk"
```

### Error: Gradle build failed
```bash
# Clean gradle cache
cd android
./gradlew clean

# Rebuild
./gradlew assembleRelease
```

### Error: Out of memory
```bash
# Increase heap size in android/gradle.properties
org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=512m
```

---

## Quick Build Commands

### For Testing (Debug APK)
```bash
cd swechapp
npx expo prebuild --platform android
cd android
gradlew assembleDebug
```

### For Production (Release APK)
```bash
cd swechapp
npx expo prebuild --platform android
cd android
gradlew assembleRelease
```

### Using EAS (Easiest)
```bash
cd swechapp
eas build --platform android --profile preview --local
```

---

## APK Locations

After successful build, find your APK at:

**Debug APK:**
```
android/app/build/outputs/apk/debug/app-debug.apk
```

**Release APK:**
```
android/app/build/outputs/apk/release/app-release.apk
```

**EAS Build:**
```
Check the EAS build dashboard or download link provided
```

---

## File Size Optimization

To reduce APK size:

1. **Enable ProGuard** (in android/app/build.gradle):
```gradle
buildTypes {
    release {
        minifyEnabled true
        shrinkResources true
        proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
    }
}
```

2. **Enable App Bundle** (smaller than APK):
```bash
./gradlew bundleRelease
```

3. **Split APKs by ABI**:
```gradle
splits {
    abi {
        enable true
        reset()
        include 'armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'
        universalApk false
    }
}
```

---

## Next Steps

After building:

1. **Test APK** on multiple devices
2. **Sign APK** for Play Store (if publishing)
3. **Generate App Bundle** (.aab) for Play Store
4. **Upload to Play Store** or distribute directly

---

## Signing APK for Release

For Play Store submission, you need a signed APK:

```bash
# Generate keystore
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000

# Sign APK
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore my-release-key.keystore app-release-unsigned.apk my-key-alias

# Verify signature
jarsigner -verify -verbose -certs app-release-unsigned.apk
```

---

## Support

If you encounter issues:
1. Check the error logs
2. Verify all environment variables
3. Ensure Android SDK is properly installed
4. Try cleaning and rebuilding
5. Check Expo documentation: https://docs.expo.dev/

---

**Happy Building! 🚀**
