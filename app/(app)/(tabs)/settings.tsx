import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Fonts } from '@/constants/Fonts';
import { logger, storageService } from '@/src/shared/services';
import { userService } from '@/src/features';
import { useAuth } from '@/contexts/AuthContext';
import type { UserProfile } from '@/src/shared/types';

const {width: screenWidth, height: screenHeight} = Dimensions.get("window");

export default function ProfileScreen() {
  const router = useRouter();
  const { logout, updateUser } = useAuth();
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfileData = useCallback(async () => {
    try {
      // Try to get student ID from multiple sources
      let stdid = await storageService.get('studentId');
      
      // If not found, try getting it from stored userData
      if (!stdid) {
        const userDataStr = await storageService.get('userData');
        if (userDataStr) {
          const userData = JSON.parse(userDataStr);
          stdid = userData.stdid || userData.name; // Fallback to name which is the username/student ID
        }
      }
      
      if (!stdid) {
        logger.error('Student ID not found in storage');
        Alert.alert(
          'Session Expired',
          'Please login again to view your profile.',
          [
            {
              text: 'OK',
              onPress: () => {
                router.replace('/(auth)/login');
              },
            },
          ]
        );
        return;
      }

      logger.info('Fetching profile data');
      const result = await userService.fetchProfile(stdid);

      if (result.success && result.data?.data) {
        logger.info('Profile fetched successfully');
        setUserData(result.data.data);
        // Save student ID for future use
        await storageService.set('studentId', result.data.data.stdid);
        // Update the global auth context with the full user profile
        await updateUser(result.data.data);
      } else {
        throw new Error(result.message || 'Failed to load profile');
      }
    } catch (error: any) {
      logger.error('Profile fetch error', error);
      const errorMessage = error?.response?.data?.msg || error?.data?.msg || error?.message || 'Failed to load profile';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  }, [router, updateUser]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  const performLogout = async () => {
    await logout();
    router.replace('/(auth)/welcome');
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              logger.info('Logout confirmed - calling logout function');
              await performLogout();
              logger.info('Logout completed - auth state should trigger redirect');
            } catch (error) {
              logger.error('Logout error', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (!userData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>No profile data found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Image source={require('../../../assets/images/back-arrow.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <Image source={require('../../../assets/images/logo_Colour.png')} style={styles.logo} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileCardAccent} />
          <View style={styles.avatarContainer}>
            <View style={styles.avatarCircle}>
              <Image source={require('../../../assets/images/profile-avatar.png')} style={styles.avatarImage} />
            </View>
          </View>
          <Text style={styles.userName}>{userData.name}</Text>
          <Text style={styles.userId}>{userData.stdid}</Text>
        </View>

        {/* Personal Info */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Personal Information</Text>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue} numberOfLines={1} ellipsizeMode="middle">
              {userData.email}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Mobile</Text>
            <Text style={styles.infoValue} numberOfLines={1} ellipsizeMode="tail">
              {userData.mobile}
            </Text>
          </View>
        </View>

        {/* Academic Info */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Academic Information</Text>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>University</Text>
            <Text style={styles.infoValue} numberOfLines={1} ellipsizeMode="tail">
              {userData.university}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Department</Text>
            <Text style={styles.infoValue} numberOfLines={1} ellipsizeMode="tail">
              {userData.department}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>School</Text>
            <Text style={styles.infoValue} numberOfLines={1} ellipsizeMode="tail">
              {userData.school}
            </Text>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: screenWidth * 0.04,
    paddingVertical: screenHeight * 0.018,
    backgroundColor: '#fff',
    borderBottomWidth: 0,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  // backButton: {
  //   padding: 8,
  // },
  backIcon: {
    width: screenWidth * 0.055,
    height: screenWidth * 0.055,
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0A4595',
    fontFamily: Fonts.heading.fontFamily,
  },
  logo: {
    width: screenWidth * 0.085,
    height: screenWidth * 0.085,
    resizeMode: 'contain',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 90 : 80,
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 22,
    marginBottom: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    overflow: 'hidden',
  },
  profileCardAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: '#EEF3FF',
  },
  avatarContainer: {
    marginBottom: 12,
  },
  avatarCircle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0A4595',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: 45,
  },
  userName: {
    fontSize: 21,
    fontWeight: '700',
    color: '#0A4595',
    marginBottom: 6,
    fontFamily: Fonts.heading.fontFamily,
  },
  userId: {
    fontSize: 14,
    color: '#6D7782',
    fontWeight: '600',
    fontFamily: Fonts.body.fontFamily,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0A4595',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F5',
    fontFamily: Fonts.heading.fontFamily,
  },
  infoItem: {
    paddingVertical: 10,
  },
  infoLabel: {
    fontSize: 12,
    color: '#7B8794',
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: Fonts.body.fontFamily,
  },
  infoValue: {
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '600',
    fontFamily: Fonts.body.fontFamily,
  },
  divider: {
    height: 1,
    backgroundColor: '#f8f9fa',
    marginVertical: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0A4595',
    marginRight: 15,
    marginTop: 6,
  },
  timelineDotEnd: {
    backgroundColor: '#28a745',
  },
  timelineLine: {
    position: 'absolute',
    left: 6,
    top: 22,
    bottom: 22,
    width: 1,
    backgroundColor: '#dee2e6',
  },
  timelineContent: {
    flex: 1,
  },
  timelineLabel: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '500',
    marginBottom: 2,
    fontFamily: Fonts.body.fontFamily,
  },
  timelineValue: {
    fontSize: 16,
    color: '#212529',
    fontWeight: '600',
    fontFamily: Fonts.body.fontFamily,
  },
  logoutButton: {
    backgroundColor: '#D9383A',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginTop: 18,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  logoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutIcon: {
    width: 20,
    height: 20,
    tintColor: '#fff',
    marginRight: 10,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.body.fontFamily,
  },
});
