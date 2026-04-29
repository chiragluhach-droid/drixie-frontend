// app/_layout.tsx
import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet, Platform, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AuthProvider } from '../contexts/AuthContext';
import { ErrorBoundary } from '@/components/navigation';
import { logger } from '@/src/shared/services';

// Prevent the splash screen from auto-hiding before we're ready
if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync();
}

function RootLayoutContent() {
  const [fontsLoaded, fontError] = useFonts({
    'AbrilFatface-Regular': require('../assets/fonts/AbrilFatface-Regular.ttf'),
    'Montserrat-Regular': require('../assets/fonts/Montserrat-Regular.ttf'),
  });
  const [isReady, setIsReady] = useState(Platform.OS === 'web');

  useEffect(() => {
    logger.debug('RootLayoutContent fonts loaded');
    if (fontsLoaded || fontError) {
      if (Platform.OS !== 'web') {
        SplashScreen.hideAsync();
      }
      setIsReady(true);
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (Platform.OS === 'web' || isReady) return;
    const timeoutId = setTimeout(() => {
      logger.warn('RootLayoutContent font load timeout, continuing');
      SplashScreen.hideAsync();
      setIsReady(true);
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [isReady]);

  // On web, render immediately. On mobile, wait for fonts
  if (!isReady && Platform.OS !== 'web') {
    logger.debug('RootLayoutContent not ready yet, returning null');
    return null;
  }

  if (fontError) {
    logger.warn('RootLayoutContent font loading error', fontError);
  }

  logger.debug('RootLayoutContent rendering Slot');
  
  // Use regular View on web, SafeAreaView on mobile
  const Container = Platform.OS === 'web' ? View : SafeAreaView;

  return (
    <SafeAreaProvider>
      <Container style={styles.safeArea}>
        <Slot />
      </Container>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  logger.debug('RootLayout mounting on platform');

  return (
    <ErrorBoundary>
      <AuthProvider>
        <RootLayoutContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
});
