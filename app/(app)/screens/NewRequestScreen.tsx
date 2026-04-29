import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import DashboardHeader from '@/components/DashboardHeader';
import NewRequestView from '../views/NewRequestView';
import { useAuth } from '@/contexts/AuthContext';

export const options = {
  headerShown: false,
  headerTitle: '',
  headerBackTitleVisible: false,
};

export const unstable_settings = {
  headerShown: false,
};

const NewRequestScreen = () => {
  const { user } = useAuth();
  
  return (
    <View style={styles.container}>
      <DashboardHeader
        username={user?.name || 'User'}
        onSidebarPress={() => {}}
        onNotificationPress={() => {
          router.push('/screens/NotificationScreen');
        }}
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <NewRequestView />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
});

export default NewRequestScreen;
