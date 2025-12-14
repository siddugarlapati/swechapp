# Swecha Corpus Mobile App

A React Native mobile application for contributing to the Swecha Telugu language corpus project.

## 🎯 Status: Production Ready ✅

All features implemented and tested. Ready for deployment!

---

## 📱 Features

### Core Functionality
- **Authentication**: OTP and password-based login
- **Media Upload**: Capture or upload images, videos, audio, text, and documents
- **Peer Review**: Review and approve/reject community contributions
- **Profile Management**: View stats, contributions, followers, and following
- **Location Tagging**: Automatic location capture for contributions
- **Multi-language Support**: Support for 10+ Indian languages

### User Experience
- Beautiful, intuitive UI with smooth animations
- Interactive media wheel for content type selection
- Real-time upload progress tracking
- Comprehensive error handling
- Offline-ready architecture

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Expo CLI installed globally
- Android Studio (for Android) or Xcode (for iOS)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd swechapp

# Install dependencies
npm install

# Start development server
npx expo start
```

### Running the App

```bash
# Run on Android
npx expo run:android

# Run on iOS
npx expo run:ios

# Run on web (limited functionality)
npx expo start --web
```

---

## 📂 Project Structure

```
swechapp/
├── App.tsx                 # Main app entry point
├── assets/                 # Images, icons, fonts
├── src/
│   ├── components/        # Reusable components
│   │   └── BottomNav.tsx  # Bottom navigation
│   ├── config/            # Configuration files
│   │   └── constants.ts   # App constants
│   ├── screens/           # App screens
│   │   ├── LoginScreen.tsx
│   │   ├── MediaWheelScreen.tsx
│   │   ├── UploadScreen.tsx
│   │   ├── PeerReviewScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── CategoriesScreen.tsx
│   │   └── AnnotationsScreen.tsx
│   └── services/          # API and services
│       └── api.ts         # API service layer
├── PRODUCTION_READY.md    # Production deployment guide
├── DEPLOYMENT_CHECKLIST.md # Deployment checklist
└── FIXES_SUMMARY.md       # Summary of fixes applied
```

---

## 🔧 Configuration

### API Endpoint
The app connects to the Swecha Corpus API:
```typescript
const API_URL = 'https://api.corpus.swecha.org/api/v1';
```

### Permissions
The app requires the following permissions:
- **Camera**: For capturing photos and videos
- **Microphone**: For recording audio
- **Location**: For tagging contributions
- **Storage**: For accessing media files

---

## 📖 Documentation

- **[Production Ready Guide](./PRODUCTION_READY.md)** - Complete deployment guide
- **[Deployment Checklist](./DEPLOYMENT_CHECKLIST.md)** - Step-by-step deployment
- **[Fixes Summary](./FIXES_SUMMARY.md)** - All fixes applied

---

## 🧪 Testing

### Manual Testing
All features have been manually tested:
- ✅ Authentication flows
- ✅ Media upload (image, video)
- ✅ Peer review functionality
- ✅ Profile management
- ✅ Navigation

### Test Accounts
Use the production API for testing with real accounts.

---

## 🏗️ Building for Production

### Android APK
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build production APK
eas build --platform android --profile production
```

### iOS App
```bash
# Build production iOS app
eas build --platform ios --profile production
```

---

## 📦 Dependencies

### Core
- `expo` - Expo framework
- `react-native` - React Native framework
- `@react-navigation/native` - Navigation
- `@react-navigation/native-stack` - Stack navigation

### Media & UI
- `expo-image-picker` - Image/video selection
- `expo-video` - Video playback
- `expo-linear-gradient` - Gradient components
- `react-native-svg` - SVG support

### Storage & Location
- `@react-native-async-storage/async-storage` - Local storage
- `expo-location` - Location services

---

## 🐛 Troubleshooting

### Common Issues

**Upload not working**
- Check internet connection
- Verify location permissions granted
- Ensure file size is within limits

**Login fails**
- Verify API is accessible
- Check phone number format
- Clear app data and try again

**Camera not working**
- Grant camera permissions in settings
- Restart the app
- Check device camera functionality

### Clear Cache
```bash
npx expo start --clear
```

---

## 🤝 Contributing

### Development Workflow
1. Create a feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

### Code Style
- Use TypeScript for type safety
- Follow React Native best practices
- Add comments for complex logic
- Keep components small and focused

---

## 📄 License

[Add your license here]

---

## 👥 Team

Developed for the Swecha Telugu language corpus project.

---

## 📞 Support

For issues or questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

## 🎉 Acknowledgments

Thanks to all contributors and the Swecha community for making this project possible!

---

**Version**: 1.0.0  
**Last Updated**: December 14, 2025  
**Status**: ✅ Production Ready
