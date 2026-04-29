// app/(app)/(tabs)/_layout.tsx
// This file defines the layout and options for your bottom tab navigation.

import { Tabs } from 'expo-router';
import React from 'react';
import { Image } from 'react-native';
import CustomTabBar from '@/components/CustomTabBar';

import homeIcon from '../../../assets/images/dashboard-icon.png';
import profileIcon from '../../../assets/images/profile-avatar.png';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={() => <CustomTabBar />}
      screenOptions={{
        headerShown: false,
        
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <Image source={homeIcon} style={{ width: 24, height: 22, tintColor: color }} />
          ),
        }}
      />
      <Tabs.Screen
        name="new-request"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="track_req"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <Image source={profileIcon} style={{ width: 24, height: 24, tintColor: color }} />
          ),
        }}
      />
    </Tabs>
  );
}
