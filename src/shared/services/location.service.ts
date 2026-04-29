/**
 * Location Service
 * Handles geolocation with permission handling and caching
 */

import * as Location from 'expo-location';
import { logger } from './logger.service';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Default coordinates (can be set to campus location)
const DEFAULT_LOCATION: Coordinates = {
  latitude: 0,
  longitude: 0,
};

class LocationService {
  private cachedLocation: Coordinates | null = null;
  private permissionGranted: boolean = false;

  /**
   * Get current location coordinates
   * Returns cached location if available, otherwise requests fresh location
   */
  async getCurrentLocation(): Promise<Coordinates> {
    if (this.cachedLocation) {
      logger.debug('Using cached location');
      return this.cachedLocation;
    }

    try {
      // Request permissions
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        logger.warn('Location permission denied');
        return DEFAULT_LOCATION;
      }

      this.permissionGranted = true;

      // Get location with timeout
      const location = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        this.timeout(10000), // 10 second timeout
      ]);

      if (!location) {
        logger.warn('Location request timed out');
        return DEFAULT_LOCATION;
      }

      this.cachedLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      logger.debug('Location retrieved:', this.cachedLocation);
      return this.cachedLocation;
    } catch (error) {
      logger.error('Failed to get location', error);
      return DEFAULT_LOCATION;
    }
  }

  /**
   * Check if location permission is granted
   */
  async hasPermission(): Promise<boolean> {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      this.permissionGranted = status === 'granted';
      return this.permissionGranted;
    } catch (error) {
      logger.error('Failed to check location permission', error);
      return false;
    }
  }

  /**
   * Request location permission
   */
  async requestPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      this.permissionGranted = status === 'granted';
      
      if (this.permissionGranted) {
        logger.info('Location permission granted');
      } else {
        logger.warn('Location permission denied');
      }
      
      return this.permissionGranted;
    } catch (error) {
      logger.error('Failed to request location permission', error);
      return false;
    }
  }

  /**
   * Clear cached location (useful when you need fresh data)
   */
  clearCache(): void {
    this.cachedLocation = null;
    logger.debug('Location cache cleared');
  }

  /**
   * Get location coordinates as strings for API requests
   * Returns 'permission-denied' if location is unavailable
   */
  async getLocationStrings(): Promise<{ ltd: string; lgntd: string }> {
    try {
      const location = await this.getCurrentLocation();
      
      // If location is default (0, 0), permission was denied or failed
      if (location.latitude === 0 && location.longitude === 0) {
        logger.warn('Location unavailable, using permission-denied');
        return {
          ltd: 'permission-denied',
          lgntd: 'permission-denied',
        };
      }

      return {
        ltd: location.latitude.toString(),
        lgntd: location.longitude.toString(),
      };
    } catch (error) {
      logger.error('Failed to get location strings', error);
      return {
        ltd: 'permission-denied',
        lgntd: 'permission-denied',
      };
    }
  }

  /**
   * Timeout helper for location request
   */
  private timeout(ms: number): Promise<null> {
    return new Promise((resolve) => setTimeout(() => resolve(null), ms));
  }
}

export const locationService = new LocationService();
