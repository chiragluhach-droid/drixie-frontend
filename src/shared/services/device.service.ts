/**
 * Device Service
 * Handles device identification and information
 * Caches device ID for performance
 */

import * as Device from 'expo-device';
import * as Application from 'expo-application';
import { Platform } from 'react-native';
import { logger } from './logger.service';

export interface DeviceInfo {
  brand: string | null;
  modelName: string | null;
  osName: string | null;
  osVersion: string | null;
  platform: typeof Platform.OS;
}

class DeviceService {
  private cachedDeviceId: string | null = null;

  /**
   * Get unique device identifier
   * Caches result for performance
   */
  async getDeviceId(): Promise<string> {
    if (this.cachedDeviceId) {
      return this.cachedDeviceId;
    }

    try {
      let deviceId: string;

      if (Platform.OS === 'android') {
        const androidId = Application.getAndroidId();
        deviceId = androidId ?? this.generateFallbackId();
      } else if (Platform.OS === 'ios') {
        const iosId = await Application.getIosIdForVendorAsync();
        deviceId = iosId ?? this.generateFallbackId();
      } else {
        deviceId = this.generateFallbackId();
      }

      this.cachedDeviceId = deviceId;
      logger.debug('Device ID retrieved:', deviceId.substring(0, 8) + '...');
      return deviceId;
    } catch (error) {
      logger.error('Failed to get device ID', error);
      const fallbackId = this.generateFallbackId();
      this.cachedDeviceId = fallbackId;
      return fallbackId;
    }
  }

  /**
   * Get device information for debugging/analytics
   */
  getDeviceInfo(): DeviceInfo {
    return {
      brand: Device.brand,
      modelName: Device.modelName,
      osName: Device.osName,
      osVersion: Device.osVersion,
      platform: Platform.OS,
    };
  }

  /**
   * Generate a fallback ID when native ID is unavailable
   */
  private generateFallbackId(): string {
    const random = Math.random().toString(36).substring(2, 15);
    const timestamp = Date.now().toString(36);
    const fallbackId = `fallback-${timestamp}-${random}`;
    logger.warn('Using fallback device ID');
    return fallbackId;
  }

  /**
   * Clear cached device ID (useful after logout)
   */
  clearCache(): void {
    this.cachedDeviceId = null;
    logger.debug('Device ID cache cleared');
  }
}

export const deviceService = new DeviceService();
