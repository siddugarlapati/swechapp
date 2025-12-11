# Mobile App UI Update Plan

## Goal
Update the React Native Expo mobile app to match the web app's UI and functionality exactly.

## Current Status
- Mobile app has basic screens but different UI from web
- **CRITICAL ISSUE**: React Navigation 7.x is incompatible with React 19.1.0
- App crashes at runtime with: "TypeError: expected dynamic type 'boolean', but had type 'string'"

## Required Actions

### 1. Fix React Navigation Compatibility (PRIORITY 1)
```bash
cd corpus-mobile-app
npm install react@18.2.0 @types/react@18.2.0 react-native@0.76.0
```

### 2. Install Required Dependencies
```bash
npm install expo-linear-gradient
npm install expo-image-picker
npm install expo-camera
npm install expo-location
npm install @react-native-async-storage/async-storage
```

### 3. Update Screens to Match Web UI

#### LoginScreen
- Add gradient background (purple/blue like web)
- Add logo circle
- Match card styling with rounded corners and shadows
- Add info boxes for OTP flow
- Match button styles (emerald green)
- Add digit counters

#### MediaWheelScreen
- Implement circular wheel with colored segments
- Add media type icons (Image, Text, Audio, Video, Document)
- Match colors: Emerald (#10b981), Slate (#64748b), Amber (#f59e0b), Red (#ef4444), Cyan (#06b6d4)
- Add center circle with selected media info
- Add decorative elements and animations

#### CategoriesScreen
- Two-column grid layout
- Category cards with emojis
- Match web categories list (21 categories)
- Add hover/press effects
- Right panel with upload preview

#### UploadScreen
- Add category dropdown at top
- All fields: Title, Description, Location, Content/File, Language, Release Rights
- Location verification with map picker
- File upload with progress bar
- Match form styling from web

#### PeerReviewScreen
- Add search bar in header
- Infinite scroll for records
- Match card styling
- Add review actions (approve/reject)
- Search functionality (filter by username, title, description, language)

#### BottomNav Component
- 5 items: Home, Review, Annotate, Profile, Logout
- Match web styling
- Logout button in red
- Active state indicators

### 4. Color Scheme (Match Web)
```javascript
const colors = {
  emerald: '#10b981',
  slate: '#64748b',
  amber: '#f59e0b',
  red: '#ef4444',
  cyan: '#06b6d4',
  purple: '#7c3aed',
  blue: '#2563eb',
};
```

### 5. Backend Integration
- API URL: `https://dev.api.corpus.swecha.org/api/v1`
- OTP Login: `/auth/login/send-otp` and `/auth/login/verify-otp`
- Upload: `/records/upload` with chunked upload support
- Peer Review: `/records/next-for-review`
- Location Verification: `/location/verify-location`

### 6. Features to Implement
- [ ] Token storage with AsyncStorage
- [ ] Camera integration for photo/video capture
- [ ] Audio recording
- [ ] File picker for documents
- [ ] Location picker with map
- [ ] Chunked file upload with progress
- [ ] Search functionality in peer review
- [ ] Infinite scroll
- [ ] Pull to refresh

### 7. Testing Checklist
- [ ] Login flow works
- [ ] Media type selection works
- [ ] Category selection works
- [ ] File upload works with progress
- [ ] Location capture works
- [ ] Peer review loads records
- [ ] Search filters records
- [ ] Bottom navigation works
- [ ] Logout clears data

## Next Steps
1. Fix React Navigation compatibility issue first
2. Install all required dependencies
3. Update screens one by one starting with LoginScreen
4. Test each screen before moving to next
5. Implement backend integration
6. Test on real devices (iOS and Android)

## Notes
- The web app uses Tailwind CSS classes, mobile app uses StyleSheet
- Need to translate web's responsive design to mobile layouts
- Some web features (like hover effects) need to be adapted for touch
- Consider using React Native Paper or NativeBase for consistent UI components
