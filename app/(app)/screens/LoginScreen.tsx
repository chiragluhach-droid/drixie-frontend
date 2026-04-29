// screens/LoginScreen.tsx
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { KeyboardAvoidingView, Platform, Alert } from 'react-native';

import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/src/features/auth/services/auth.service';
import { logger } from '@/src/shared/services';
import LoginView from '../views/LoginView';

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const { login } = useAuth();

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    logger.debug('LoginScreen isOtpSent changed');
  }, [isOtpSent]);


  const handleLoginPress = async () => {
    setError('');
    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(username, otp);
      if (success) {
        router.replace('/(app)/(tabs)'); // Navigate to authenticated tabs
      } else {
        setError('Invalid username or OTP.');
      }
    } catch {
      setError('An unexpected error occurred during login.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async (): Promise<boolean> => {
    if (!username) {
      setError('Please enter a username first');
      return false;
    }
    if (resendCooldown > 0) return false;

    setIsResending(true);
    setError('');
    
    try {
      const result = await authService.sendOTP(username);
      if (result.success) {
        setResendCooldown(60);
        setIsOtpSent(true); // Move to OTP screen
        logger.info('OTP sent successfully, transitioning to OTP screen');
        Alert.alert('Success', 'OTP has been sent to your registered email.');
        return true;
      } else {
        setError(result.message);
        return false;
      }
    } catch {
      setError('Failed to resend OTP.');
      return false;
    } finally {
      setIsResending(false);
    }
    
  };

  const handleBackPress = () => {
    // If on OTP screen, go back to username screen
    if (isOtpSent) {
      setIsOtpSent(false);
      setOtp('');
      setError('');
      return;
    }
    
    // Otherwise go back to previous screen
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : -50}
    >
      <LoginView
        username={username}
        onUsernameChange={setUsername}
        otp={otp}
        onOtpChange={setOtp}
        onLoginPress={handleLoginPress}
        onBackPress={handleBackPress}
        onResendOTP={handleResendOTP}
        error={error}
        isLoading={isLoading}
        isResending={isResending}
        resendCooldown={resendCooldown}
        isOtpSent={isOtpSent}
      />
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
