// app/(tabs)/index.tsx
// This acts as the 'Controller' for the Dashboard, managing data and orchestrating views.
// It is now the default screen for your 'Home' tab.

import { router } from 'expo-router'; // For navigation
import React, { useEffect, useState } from 'react';
import { Dimensions, Image, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/Fonts';
import { logger } from '@/src/shared/services';
import { useAuth } from '@/contexts/AuthContext';

// Import reusable components
import ActionButton from '@/components/ActionButton'; // Reusable action buttons
import CampusNewsCarousel from '@/components/CampusNewsCarousel'; // Carousel for news
import DashboardHeader from '@/components/DashboardHeader'; // Custom header component

// Import local images
import contactSupportIcon from '../../../assets/images/contacts-support-icon.png'; // Icon for Contact Support
import manavRachnaLogo from '../../../assets/images/manav-rachna-logo.png'; // Manav Rachna logo
import pendingActionsIcon from '../../../assets/images/pending-actions-icon.png'; // Icon for Pending Actions
import requestStatusIcon from '../../../assets/images/request-status-icon.png'; // Icon for Request Status
import newRequestIcon from '../../../assets/images/plus.png'; // Icon for Raise Request

// Import your specific local news images here
import campusnew1 from '../../../assets/images/campusnews1.png';
import campusnew2 from '../../../assets/images/campusnews2.png';
import campusnew3 from '../../../assets/images/campusnews3.png';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Service to fetch campus news
const DashboardService = {
  // TODO: Replace with API call to fetch real campus news
  // API endpoint: GET /user/campus-news
  fetchCampusNews: async () => {
    // Simulate fetching news items
    return new Promise(resolve => {
      setTimeout(() => {
        resolve([
          {
            id: '1',
            text: 'Over 1 million teachers earn CBSE schools but only a fraction are trained in 21st-century skills like design thinking ',
            imageUrl: campusnew1,
            link: 'https://example.com/webinar1',
          },
          {
            id: '2',
            text: 'Why are top Indian schools hiring educators with a global lens? Discover the opportunities!',
            imageUrl: campusnew2,
            link: 'https://example.com/news2',
          },
          {
            id: '3',
            text: 'Latest campus updates and events. Stay informed!',
            imageUrl: campusnew3,
            link: 'https://example.com/news3',
          },
        ]);
      }, 700);
    });
  },
};

const DashboardScreen = () => {
  const { user } = useAuth();
  const [campusNews, setCampusNews] = useState<any[]>([]);

  // Get current date
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  const currentDate = now.toLocaleDateString(undefined, options);

  // Action buttons configuration for cleaner code
  const actionButtons = [
    {
      icon: newRequestIcon,
      text: 'Raise Request',
      route: '/new-request',
    },
    {
      icon: requestStatusIcon,
      text: 'Track My Request',
      route: '/track_req',
    },
    {
      icon: pendingActionsIcon,
      text: 'Request Log',
      route: '/screens/PendingActionsScreen',
    },
    {
      icon: contactSupportIcon,
      text: 'Quick Help',
      route: '/screens/HelpdeskContactScreen',
    },
  ];

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const news = await DashboardService.fetchCampusNews() as any[];
        setCampusNews(news);
      } catch (error) {
        logger.error('Error loading dashboard data', error);
      }
    };
    loadDashboardData();
  }, []);

  const handleNotificationPress = () => {
    router.push('/screens/NotificationScreen');
  };

  const handleActionPress = (route: string) => {
    router.push(route as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f0f0f0" />

      {/* Fixed Header - Red section with 4 placeholders */}
      <View style={styles.fixedHeader}>
        <DashboardHeader
          username={user?.name || 'User'}
          onNotificationPress={handleNotificationPress}
        />
      </View>

      {/* Main Content Area - Scrollable */}
      <View style={styles.mainContent}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Manav Rachna Logo Section */}
          <View style={styles.manavRachnaSection}>
            <Image source={manavRachnaLogo} style={styles.manavRachnaLogo} resizeMode="contain" />
          </View>

          {/* Welcome Back Message */}
          <View style={styles.welcomeContainer}>
            <View style={styles.welcomeCard}>
              <View style={styles.welcomeTextContainer}>
                <Text style={styles.welcomeDate}>{currentDate}</Text>
                <Text style={styles.welcomeMessage}>
                  Hi {user?.name || 'User'}, Welcome!
                </Text>
                <Text style={styles.welcomeSubtitle}>
                  Always stay updated in your student portal!
                </Text>
              </View>
              <View style={styles.welcomeImageContainer}>
                <Image
                  source={require('../../../assets/images/College-Student.png')}
                  style={styles.welcomeIllustration}
                  resizeMode="contain"
                />
              </View>
            </View>
          </View>

          {/* Action Buttons Section - 2x2 Grid */}
          <View style={styles.actionsContainer}>
            <View style={styles.actionButtonsGrid}>
              {/* First Row */}
              <View style={styles.actionButtonRow}>
                {actionButtons.slice(0, 2).map((button) => (
                  <View key={button.text} style={styles.actionButtonWrapper}>
                    <ActionButton
                      icon={button.icon}
                      text={button.text}
                      onPress={() => handleActionPress(button.route)}
                    />
                  </View>
                ))}
              </View>
              {/* Second Row */}
              <View style={styles.actionButtonRow}>
                {actionButtons.slice(2, 4).map((button) => (
                  <View key={button.text} style={styles.actionButtonWrapper}>
                    <ActionButton
                      icon={button.icon}
                      text={button.text}
                      onPress={() => handleActionPress(button.route)}
                    />
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Campus News Section */}
          <View style={styles.newsContainer}>
            <Text style={styles.sectionTitle}>Check what is new on campus.</Text>
            <CampusNewsCarousel newsItems={campusNews} />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
  },

  // Fixed Header - Keep original color theme
  fixedHeader: {
    backgroundColor: '#f0f0f0',
    flexShrink: 0,
  },

  // Main content area - Keep original color theme
  mainContent: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingBottom: screenHeight * 0.02,
  },

  scrollView: {
    flex: 1,
  },

  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },

  // Manav Rachna Logo Section
  manavRachnaSection: {
    backgroundColor: '#0A4595',
    paddingVertical: screenHeight * 0.025, // 2.5% of screen height
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: screenHeight * 0.025,
  },

  manavRachnaLogo: {
    width: screenWidth * 0.5, // 50% of screen width
    height: screenHeight * 0.08, // 8% of screen height
    maxWidth: 200,
    maxHeight: 89,
  },

  // Welcome Section
  welcomeContainer: {
    paddingHorizontal: screenWidth * 0.05, // 5% padding on sides
    marginBottom: screenHeight * 0.025,
  },

  welcomeCard: {
    backgroundColor: '#B22B2D',
    borderRadius: 15,
    padding: screenWidth * 0.05,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: screenHeight * 0.12, // 12% of screen height
  },

  welcomeTextContainer: {
    flex: 1,
    paddingRight: 10,
  },

  welcomeDate: {
    fontSize: screenWidth * 0.035, // Responsive font size
    color: '#fff',
    marginBottom: 5,
    fontFamily: Fonts.body.fontFamily,
  },

  welcomeMessage: {
    fontSize: screenWidth * 0.04,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
    flexWrap: 'wrap',
    fontFamily: Fonts.heading.fontFamily,
  },

  welcomeSubtitle: {
    fontSize: screenWidth * 0.03,
    color: '#fff',
    marginBottom: 10,
    flexWrap: 'wrap',
    fontFamily: Fonts.body.fontFamily,
  },

  welcomeImageContainer: {
    width: screenWidth * 0.2, // 20% of screen width
    height: screenWidth * 0.2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  welcomeIllustration: {
    width: '100%',
    height: '100%',
  },

  // News Section
  newsContainer: {
    marginBottom: screenHeight * 0.025,
  },

  sectionTitle: {
    fontSize: screenWidth * 0.045,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: screenWidth * 0.05,
    marginBottom: 15,
    fontFamily: Fonts.heading.fontFamily,
  },

  // Action Buttons - Perfectly Centered 2x2 Grid using Flexbox
  actionsContainer: {
    alignItems: 'center', // Center the entire grid
    paddingHorizontal: screenWidth * 0.08, // Increased padding for better centering
    marginBottom: screenHeight * 0.025,
  },

  actionButtonsGrid: {
    width: '100%',
    maxWidth: screenWidth * 0.85, // Constrain max width for better centering
    alignItems: 'center',
  },

  actionButtonRow: {
    flexDirection: 'row',
    justifyContent: 'center', // Center the row content
    alignItems: 'center',
    width: '100%',
    marginBottom: screenHeight * 0.02,
    paddingHorizontal: screenWidth * 0.02,
  },

  actionButtonWrapper: {

    marginHorizontal: screenWidth * 0.025, // Equal spacing between buttons
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default DashboardScreen;
