import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { TokenService } from '../services/api';
import Svg, { Path, Polyline, Line, Circle, Rect } from 'react-native-svg';

interface BottomNavProps {
  navigation: any;
  activeTab?: string;
}

const IconHome = ({ color = '#64748b', size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </Svg>
);

const IconReview = ({ color = '#64748b', size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </Svg>
);

const IconAnnotate = ({ color = '#64748b', size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <Polyline points="14 2 14 8 20 8" />
    <Path d="M9 13l2 2 4-4" />
  </Svg>
);

const IconProfile = ({ color = '#64748b', size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <Circle cx="12" cy="7" r="4" />
  </Svg>
);

const IconLogout = ({ color = '#ef4444', size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <Polyline points="16 17 21 12 16 7" />
    <Line x1="21" x2="9" y1="12" y2="12" />
  </Svg>
);

const navItems = [
  { name: 'Home', icon: IconHome, route: 'MediaWheel', color: '#64748b', activeColor: '#000000' },
  { name: 'Review', icon: IconReview, route: 'PeerReview', color: '#64748b', activeColor: '#000000' },
  { name: 'Annotate', icon: IconAnnotate, route: 'Annotations', color: '#64748b', activeColor: '#000000' },
  { name: 'Profile', icon: IconProfile, route: 'Profile', color: '#64748b', activeColor: '#000000' },
  { name: 'Logout', icon: IconLogout, route: 'Logout', isLogout: true, color: '#ef4444', activeColor: '#ef4444' },
];

export default function BottomNav({ navigation, activeTab = 'Home' }: BottomNavProps) {
  const handlePress = async (item: typeof navItems[0]) => {
    if (item.isLogout) {
      await TokenService.clearAll();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } else {
      navigation.navigate(item.route);
    }
  };

  return (
    <View style={styles.container}>
      {navItems.map((item) => {
        const isActive = activeTab === item.name;
        const IconComponent = item.icon;
        const iconColor = isActive ? item.activeColor : item.color;

        // Special case for logout which is always red
        const finalColor = item.isLogout ? '#ef4444' : iconColor;

        return (
          <Pressable
            key={item.name}
            style={({ pressed }) => [
              styles.navItem,
              pressed && { opacity: 0.7 }
            ]}
            onPress={() => handlePress(item)}
          >
            <View style={[isActive && styles.activeIconContainer]}>
              <IconComponent color={finalColor} size={24} />
            </View>
            <Text
              style={[
                styles.label,
                { color: finalColor },
                isActive && { fontWeight: '700' },
              ]}
            >
              {item.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingVertical: 8,
    paddingHorizontal: 8,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  activeIconContainer: {
    marginBottom: 2,
    marginTop: -2,
    transform: [{ scale: 1.05 }],
  },
  label: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  },
});
