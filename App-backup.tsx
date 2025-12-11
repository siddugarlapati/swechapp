import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import LoginScreen from './src/screens/LoginScreen';
import MediaWheelScreen from './src/screens/MediaWheelScreen';
import CategoriesScreen from './src/screens/CategoriesScreen';
import UploadScreen from './src/screens/UploadScreen';
import PeerReviewScreen from './src/screens/PeerReviewScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AnnotationsScreen from './src/screens/AnnotationsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MediaWheel" component={MediaWheelScreen} />
        <Stack.Screen name="Categories" component={CategoriesScreen} />
        <Stack.Screen name="Upload" component={UploadScreen} />
        <Stack.Screen name="PeerReview" component={PeerReviewScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Annotations" component={AnnotationsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
