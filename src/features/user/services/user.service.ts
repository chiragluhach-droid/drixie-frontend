/**
 * User Service
 * Handles user profile operations
 */

import { httpClient, logger } from '@/src/shared/services';
import { API_ENDPOINTS } from '@/src/config';
import type {
  FetchProfileRequest,
  FetchProfileResponse,
  BaseApiResponse,
} from '@/src/shared/types';

class UserService {
  /**
   * Fetch user profile
   * @param stdid Student ID
   * @returns Promise with user profile data
   */
  async fetchProfile(stdid: string): Promise<BaseApiResponse<FetchProfileResponse>> {
    try {
      logger.info('UserService: Fetching profile');

      const payload: FetchProfileRequest = { stdid };

      const response = await httpClient.post<FetchProfileResponse>(
        API_ENDPOINTS.USER.PROFILE,
        payload
      );

      logger.info('UserService: Profile fetched successfully');

      return {
        success: response.data.txn || false,
        message: response.data.msg || 'Profile fetched successfully',
        data: response.data,
      };
    } catch (error: any) {
      logger.error('UserService: Failed to fetch profile', error);

      // Extract the actual error message from the server response
      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to fetch profile. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }
}

export const userService = new UserService();
export default userService;
