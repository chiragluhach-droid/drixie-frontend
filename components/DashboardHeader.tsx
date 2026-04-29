// app/components/DashboardHeader.js (or DashboardHeader.tsx)
// This is a 'View' component for the Dashboard Header.

import React from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Import icons
import almaMateLogoSmall from '../assets/images/logo_Colour.png'; // Small AlmaMate logo
import notificationIcon from '../assets/images/notification-icon.png'; // Notification icon
import profileAvatar from '../assets/images/profile-avatar.png'; // Profile avatar icon

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface DashboardHeaderProps {
  username: string;
  onSidebarPress?: () => void;
  onNotificationPress?: () => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ username, onSidebarPress, onNotificationPress }) => {
  return (
    <View style={[styles.headerContainer]}>
      {/* Left Side: Avatar + Username (2 elements as a group) */}
      <View style={styles.leftSection}>
        <View style={styles.avatarContainer}>
          <Image source={profileAvatar} style={styles.avatar} resizeMode="contain" />
        </View>
        <View style={styles.usernameContainer}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.username} numberOfLines={1} ellipsizeMode="tail">
            {username}
          </Text>
        </View>
      </View>

      {/* Right Side: Notification + Logo (2 elements with equal spacing) */}
      <View style={styles.rightSection}>
        <TouchableOpacity onPress={onNotificationPress} style={styles.iconButton}>
          <View style={styles.iconContainer}>
            <Image source={notificationIcon} style={styles.notificationIcon} />
          </View>
        </TouchableOpacity>
        <View style={styles.logoContainer}>
          <Image source={almaMateLogoSmall} style={styles.almaMateLogo} resizeMode="contain" />
        </View>
      </View>
    </View>
  );
};

const WHITE = '#fff';

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: WHITE,
    paddingHorizontal: screenWidth * 0.05, // 5% padding on sides
    paddingBottom: screenHeight * 0.015, // 1.5% bottom padding
    paddingTop: screenHeight * 0.015, // 1.5% top padding
    minHeight: screenHeight * 0.08, // 8% of screen height
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },

  // Left Section - Avatar and Username
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    maxWidth: '65%', // Prevent text overflow on small screens
  },

  avatarContainer: {
    width: screenWidth * 0.1, // 10% of screen width
    height: screenWidth * 0.1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: screenWidth * 0.03,
  },

  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: screenWidth * 0.05,
    backgroundColor: WHITE,
  },

  usernameContainer: {
    flex: 1,
    justifyContent: 'center',
  },

  welcomeText: {
    fontSize: screenWidth * 0.032, // Responsive font size
    color: '#666',
    fontFamily: 'Montserrat-Regular',
    marginBottom: 2,
    lineHeight: screenWidth * 0.04,
  },

  username: {
    fontSize: screenWidth * 0.045, // Responsive font size
    fontFamily: 'Montserrat-Bold',
    color: '#0A4595',
    fontWeight: 'bold',
    letterSpacing: 0.5,
    lineHeight: screenWidth * 0.055,
  },

  // Right Section - Notification and Logo with equal spacing
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: screenWidth * 0.2, // Fixed width for consistent spacing
  },

  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: screenWidth * 0.01,
  },

  iconContainer: {
    width: screenWidth * 0.08, // 8% of screen width
    height: screenWidth * 0.08,
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: WHITE,
    // borderRadius: screenWidth * 0.04,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.1,
    // shadowRadius: 2,
    // elevation: 2,
  },

  notificationIcon: {
    width: screenWidth * 0.045,
    height: screenWidth * 0.045,
    tintColor: '#495057',
  },

  logoContainer: {
    width: screenWidth * 0.08, // Same size as icon for uniformity
    height: screenWidth * 0.08,
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: WHITE,
    // borderRadius: screenWidth * 0.02,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.1,
    // shadowRadius: 2,
    // elevation: 2,
  },

  almaMateLogo: {
    width: screenWidth * 0.09,
    height: screenWidth * 0.09,
  },
});

export default DashboardHeader;
