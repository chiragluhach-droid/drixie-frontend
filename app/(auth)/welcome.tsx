// app/(auth)/welcome.tsx
// Welcome screen - entry point for unauthenticated users
import React from 'react';
import { Image, ImageBackground, Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { logger } from '@/src/shared/services';

// Import local images - using relative paths that work on all platforms
const LOGO_WHITE = require('../../assets/images/LOGO_WHITE.png');
const welcomeBg = require('../../assets/images/welcomeBg.png');

export default function Welcome() {
  const handleGetStarted = () => {
    try {
      router.push('/(auth)/login');
    } catch (error) {
      logger.error('Welcome navigation error', error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background image from your Figma design */}
      <ImageBackground
        source={welcomeBg}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <View style={styles.imageOverlay} />

        <View style={styles.imageContent}>
          <Image
            source={LOGO_WHITE}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>AlmaMate</Text>
        </View>
      </ImageBackground>

      {/* The white bottom section with welcome text and button */}
      <View style={styles.bottomContainer}>
        <Text style={styles.welcomeText}>Welcome</Text>
        <Text style={styles.tagline}>
          One Stop Solution.{'\n'}Everything You Need, All in One Place{'\n'}One App to Do It All.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={handleGetStarted}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  backgroundImage: {
    flex: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  imageContent: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  logo: {
    width: 278,
    height: 227,
    marginBottom: 10,
  },
  appName: {
    fontSize: 48,
    fontFamily: Platform.OS === 'web' ? 'serif' : 'AbrilFatface-Regular',
    color: '#fff',
  },
  bottomContainer: {
    flex: 2,
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  welcomeText: {
    fontSize: 30,
    fontFamily: Platform.OS === 'web' ? 'serif' : 'AbrilFatface-Regular',
    color: '#B22B2D',
    marginBottom: 5,
  },
  tagline: {
    fontSize: 15,
    fontFamily: Platform.OS === 'web' ? 'sans-serif' : 'Montserrat-Regular',
    color: '#B22B2D',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
    marginTop: -15,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#B22B2D',
    paddingVertical: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    width: '90%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: Platform.OS === 'web' ? 'sans-serif' : 'Montserrat-Bold',
    fontWeight: 'bold',
  },
});
