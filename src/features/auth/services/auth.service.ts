/**
 * Authentication Service
 * Professional auth service using shared services for device, location, and HTTP
 * Replaces the old models/AuthService.ts with clean separation of concerns
 */

import { deviceService, locationService, logger, httpClient } from '@/src/shared/services';
import { API_ENDPOINTS } from '@/src/config';
import type {
  SendOTPRequest,
  SendOTPResponse,
  LoginRequest,
  LoginResponse,
  LoginSuccessData,
  BaseApiResponse,
} from '@/src/shared/types';

class AuthService {
  /**
   * Send OTP to user's registered device/email
   * @param username User's username or email
   * @returns Promise with success status and message
   */
  async sendOTP(username: string): Promise<BaseApiResponse<SendOTPResponse>> {
    try {
      logger.info('AuthService: Sending OTP');

      // Get system data in parallel for performance
      const [deviceId, locationData] = await Promise.all([
        deviceService.getDeviceId(),
        locationService.getLocationStrings(),
      ]);

      const payload: SendOTPRequest = {
        stdid: username,
        deviceid: deviceId,
        ltd: locationData.ltd,
        lgntd: locationData.lgntd,
      };

      const response = await httpClient.post<SendOTPResponse>(
        API_ENDPOINTS.AUTH.SEND_OTP,
        payload
      );

      logger.info('AuthService: OTP sent successfully');
      
      // Map API response (which returns {msg, txn}) to expected format
      return {
        success: response.data.txn || false,
        message: response.data.msg || 'OTP sent successfully',
      };
    } catch (error: any) {
      logger.error('AuthService: Failed to send OTP', error);

      // Extract the actual error message from the server response
      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to send OTP. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  /**
   * Login user with username and OTP
   * @param username User's username
   * @param otp 6-digit OTP code
   * @returns Promise with auth token and user data
   */
  async login(username: string, otp: string): Promise<BaseApiResponse<LoginSuccessData>> {
    try {
      logger.info('AuthService: Logging in user');

      // Get system data in parallel
      const [deviceId, locationData] = await Promise.all([
        deviceService.getDeviceId(),
        locationService.getLocationStrings(),
      ]);

      const payload: LoginRequest = {
        stdid: username,
        otp,
        deviceid: deviceId,
        ltd: locationData.ltd,
        lgntd: locationData.lgntd,
      };

      const response = await httpClient.post<LoginResponse>(
        API_ENDPOINTS.AUTH.VERIFY_OTP,
        payload
      );

      if (response.data.txn) {
        logger.info('AuthService: Login successful');
        
        // Clear cached system data after successful login
        deviceService.clearCache();
        locationService.clearCache();
        
        // Map API response to expected format
        return {
          success: true,
          message: response.data.msg,
          data: {
            token: response.data.data,
          },
        };
      }

      return {
        success: false,
        message: response.data.msg || 'Login failed',
      };
    } catch (error: any) {
      logger.error('AuthService: Login failed', error);

      // Extract the actual error message from the server response
      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Login failed. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  /**
   * Logout user (clear local cache)
   */
  async logout(): Promise<void> {
    try {
      logger.info('AuthService: Logging out user');
      
      // Clear all cached data
      deviceService.clearCache();
      locationService.clearCache();
      
      // Future: Call logout API endpoint if needed
      // await httpClient.post('/auth/logout');
    } catch (error) {
      logger.error('AuthService: Logout error', error);
    }
  }
}

export const authService = new AuthService();
