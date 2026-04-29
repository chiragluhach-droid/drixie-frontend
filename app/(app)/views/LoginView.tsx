import React, { useMemo, useState, useEffect } from 'react';
import {
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Keyboard
} from 'react-native';
import { logger } from '@/src/shared/services';

import { Fonts } from '@/constants/Fonts';

import backArrowIcon from '../../../assets/images/back-arrow.png';
import loginIllustration from '../../../assets/images/login-illustration.png';
import almaMateLogoSmall from '../../../assets/images/logo_Colour.png';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface LoginViewProps {
  username: string;
  onUsernameChange: (text: string) => void;
  otp: string;
  onOtpChange: (text: string) => void;
  onLoginPress: () => void;
  onBackPress?: () => void;
  onResendOTP: () => Promise<boolean>;
  error?: string;
  isLoading?: boolean;
  isResending?: boolean;
  isOtpSent?: boolean;
  resendCooldown?: number;
}

const LoginView: React.FC<LoginViewProps> = ({
  username,
  onUsernameChange,
  otp,
  onOtpChange,
  onLoginPress,
  onBackPress,
  onResendOTP,
  error = '',
  isLoading = false,
  isResending = false,
  isOtpSent,
  resendCooldown = 0,
}) => {
  // internal state only used if parent doesn't control the flow via isOtpSent
  const [internalOtpSent, setInternalOtpSent] = useState(false);

  // Decide which screen to show (first = username, second = otp)
  const otpStep = useMemo(() => {
    if (typeof isOtpSent === 'boolean') return isOtpSent;
    return internalOtpSent;
  }, [isOtpSent, internalOtpSent]);

  useEffect(() => {
    // if parent later toggles isOtpSent we sync internal state for consistency
    if (typeof isOtpSent === 'boolean') {
      setInternalOtpSent(isOtpSent);
    }
  }, [isOtpSent]);

  useEffect(() => {
    logger.debug('LoginView state updated');
  }, [isOtpSent, internalOtpSent, otpStep]);

  const handleBackFromOtp = () => {
    // If parent provided onBackPress, prefer that for navigation
    if (onBackPress && typeof isOtpSent === 'boolean') {
      // Controlled mode: let parent handle navigation/back
      onBackPress();
      return;
    }

    // Otherwise, in uncontrolled mode, go back to username
    if (typeof isOtpSent !== 'boolean') {
      setInternalOtpSent(false);
    } else {
      // Controlled mode without onBackPress: call onBackPress if provided
      onBackPress?.();
    }
  };
  

  return (
    <View style={styles.container}>
      {/* Top Header Section */}
      <View style={styles.header}>
        <TouchableOpacity onPress={otpStep ? handleBackFromOtp : onBackPress} style={styles.backButton}>
          <Image source={backArrowIcon} style={styles.backArrow} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{otpStep ? 'Enter OTP' : 'Log In'}</Text>
        <Image source={almaMateLogoSmall} style={styles.headerLogo} />
      </View>

      {/* Main Content Area */}
      <View style={styles.flexContainer}>
        <View style={styles.formSection}>
          {!otpStep ? (
            // FIRST SCREEN: Student ID + Send OTP
            <>
              <Text style={styles.instructionText}>
                Please enter your Student ID to proceed
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Student ID"
                placeholderTextColor="#b16062ff"
                value={username}
                onChangeText={onUsernameChange}
                autoCapitalize="none"
                keyboardType="default"
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : <View style={{ minHeight: 20 }} />}

              <TouchableOpacity
                style={[styles.sendOtpButton, (!username || isResending) && styles.disabledButton]}
                disabled={!username || isResending}
                onPress={onResendOTP}
              >
                {isResending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.sendOtpButtonText}>Send OTP</Text>
                )}
              </TouchableOpacity>

            </>
          ) : (
            // SECOND SCREEN: OTP input + Resend + Login
            <>
              <Text style={styles.instructionText}>
                Enter the 6-digit OTP sent to your registered college account
              </Text>

              <TextInput
                style={styles.input}
                placeholder="6-digit OTP"
                placeholderTextColor="#b16062ff"
                value={otp}
                onChangeText={(text) => {
                  onOtpChange(text);
                  // Dismiss keyboard when 6 digits are entered
                  if (text.length === 6) {
                    Keyboard.dismiss();
                  }
                }}
                keyboardType="numeric"
                maxLength={6}
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : <View style={{ minHeight: 20 }} />}

              <TouchableOpacity
                onPress={onResendOTP}
                style={styles.resendButton}
                disabled={isResending || resendCooldown > 0}
              >
                <Text style={styles.resendButtonText}>
                  {isResending
                    ? 'Sending...'
                    : resendCooldown > 0
                      ? `Resend OTP (${resendCooldown}s)`
                      : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <Image
          source={loginIllustration}
          style={styles.illustration}
          resizeMode="contain"
        />

        {/* Bottom action: Login button only on OTP screen */}
        {otpStep && (
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.disabledButton]}
            onPress={onLoginPress}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginButtonText}>Login</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: screenWidth * 0.05,
    paddingVertical: screenHeight * 0.015,
    minHeight: screenHeight * 0.08,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {},
  backArrow: {
    width: screenWidth * 0.075,
    height: screenWidth * 0.075,
    tintColor: '#B22B2D',
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: Fonts.bodyBold?.fontFamily || 'System',
    color: '#B22B2D',
    flex: 1,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  headerLogo: {
    width: screenWidth * 0.075,
    height: screenWidth * 0.075,
    borderRadius: 20,
    resizeMode: 'contain',
  },
  flexContainer: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 20,
    justifyContent: 'space-between',
  },
  formSection: {
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 16,
    fontFamily: Fonts.body?.fontFamily || 'System',
    color: '#B22B2D',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  input: {
    width: '100%',
    height: 50,
    borderColor: '#B22B2D',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    color: '#B22B2D',
    fontWeight: '500',
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    marginBottom: 15,
    textAlign: 'center',
    minHeight: 20,
  },
  resendButton: {
    alignSelf: 'center',
    marginBottom: 15,
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  resendButtonText: {
    fontSize: 14,
    fontFamily: Fonts.body?.fontFamily || 'System',
    color: '#B22B2D',
    textDecorationLine: 'underline',
  },
  illustration: {
    width: '85%',
    height: screenHeight * 0.25,
    maxHeight: 200,
    alignSelf: 'center',
  },
  sendOtpButton: {
    backgroundColor: '#B22B2D',
    paddingVertical: 14,
    borderRadius: 10,
    width: '90%',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  sendOtpButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: "Montserrat-Bold",
  },
  loginButton: {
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
    alignSelf: 'center',
    marginBottom: 20,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: "Montserrat-Bold",
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default LoginView;
