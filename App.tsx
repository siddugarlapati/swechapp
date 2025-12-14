import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import MediaWheelScreen from './src/screens/MediaWheelScreen';
import CategoriesScreen from './src/screens/CategoriesScreen';
import UploadScreen from './src/screens/UploadScreen';
import PeerReviewScreen from './src/screens/PeerReviewScreen';
import AnnotationsScreen from './src/screens/AnnotationsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import OtherUserProfileScreen from './src/screens/OtherUserProfileScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="MediaWheel" component={MediaWheelScreen} />
          <Stack.Screen name="Categories" component={CategoriesScreen} />
          <Stack.Screen name="Upload" component={UploadScreen} />
          <Stack.Screen name="PeerReview" component={PeerReviewScreen} />
          <Stack.Screen name="Annotations" component={AnnotationsScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="OtherUserProfile" component={OtherUserProfileScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
