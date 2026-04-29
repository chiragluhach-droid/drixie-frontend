import { useRouter, useSegments } from 'expo-router';
import React from 'react';
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import homeIcon from '../assets/images/dashboard-icon.png';
import profileIcon from '../assets/images/profile-avatar.png';
const tabs = [
  { name: 'index', title: 'Home', icon: homeIcon },
  { name: 'settings', title: 'Profile', icon: profileIcon },
];

const CustomTabBar = () => {
  const router = useRouter();
  const segments = useSegments() as string[];

  let activeTab = 'index';
  for (const tab of tabs) {
    if (segments.includes(tab.name)) {
      activeTab = tab.name;
      break;
    }
  }

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            onPress={() => {
              const route = tab.name === 'index' ? '/' : `/${tab.name}`;
              router.push(route as any);
            }}
            style={styles.tabButton}
          >
            <Image
              source={tab.icon}
              style={[styles.icon, { tintColor: isActive ? '#B22B2D' : '#8e8e93' }]}
              resizeMode="contain"
            />
            
            <Text style={[styles.label, { color: isActive ? '#B22B2D' : '#8e8e93' }]}>{tab.title}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: Platform.OS === 'ios' ? 90 : 60,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 20 : 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 8,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
  },
  icon: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginVertical: 4,
    marginHorizontal: 5,
  },
});

export default CustomTabBar;
