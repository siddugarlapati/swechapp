import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TokenService } from '../services/api';

interface BottomNavProps {
  navigation: any;
  activeTab?: string;
}

const navItems = [
  { name: 'Home', icon: '🏠', activeIcon: '🏠', route: 'MediaWheel', color: '#3b82f6' },
  { name: 'Review', icon: '👥', activeIcon: '👥', route: 'PeerReview', color: '#ef4444' },
  { name: 'Annotate', icon: '✏️', activeIcon: '✏️', route: 'Annotations', color: '#f59e0b' },
  { name: 'Profile', icon: '👤', activeIcon: '👤', route: 'Profile', color: '#8b5cf6' },
  { name: 'Logout', icon: '🚪', activeIcon: '🚪', route: 'Logout', isLogout: true, color: '#ef4444' },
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
        const isLogout = item.isLogout;

        return (
          <TouchableOpacity
            key={item.name}
            style={styles.navItem}
            onPress={() => handlePress(item)}
            activeOpacity={0.7}
          >
            <Text style={[styles.icon, isActive && { transform: [{ scale: 1.2 }] }]}>
              {item.icon}
            </Text>
            <Text
              style={[
                styles.label,
                isActive && { color: item.color, fontWeight: '700' },
                isLogout && styles.logoutLabel,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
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
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  icon: {
    fontSize: 24,
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  logoutLabel: {
    color: '#ef4444',
  },
});
