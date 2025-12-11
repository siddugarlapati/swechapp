# Fix React Navigation Dependencies

## Step 1: Clean Install
Run these commands in the `corpus-mobile-app` folder:

```bash
# Remove node_modules and lock file
rm -rf node_modules package-lock.json

# Install dependencies
npm install

# If that fails, try:
npm install --legacy-peer-deps
```

## Step 2: Clear Expo Cache
```bash
npx expo start -c
```

## What Changed
- Downgraded React from 19.1.0 to 18.3.1 (compatible with React Navigation 6.x)
- Downgraded React Navigation from 7.x to 6.x (stable version)
- Added required dependencies:
  - expo-linear-gradient (for gradient backgrounds)
  - expo-image-picker (for photo selection)
  - expo-camera (for camera access)
  - expo-location (for GPS)
  - @react-native-async-storage/async-storage (for token storage)

## Expected Result
After running these commands, the app should start without the "expected dynamic type 'boolean'" error.
