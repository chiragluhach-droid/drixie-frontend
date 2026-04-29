/**
 * Storage Service
 * Unified interface for secure storage across platforms
 * Handles SecureStore on mobile and AsyncStorage on web
 */

import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { logger } from './logger.service';

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

class StorageService {
  /**
   * Get item from secure storage
   */
  async get(key: string): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        // Return null during SSR
        if (!isBrowser) {
          return null;
        }
        return await AsyncStorage.getItem(key);
      }
      const value = await SecureStore.getItemAsync(key);
      logger.debug('Storage: Retrieved item');
      return value;
    } catch (error) {
      logger.error('Storage: Failed to get item', error);
      return null;
    }
  }

  /**
   * Set item in secure storage
   */
  async set(key: string, value: string): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        // Skip during SSR
        if (!isBrowser) {
          return false;
        }
        await AsyncStorage.setItem(key, value);
        logger.debug('Storage: Set item');
        return true;
      }
      await SecureStore.setItemAsync(key, value);
      logger.debug('Storage: Set item');
      return true;
    } catch (error) {
      logger.error('Storage: Failed to set item', error);
      return false;
    }
  }

  /**
   * Remove item from secure storage
   */
  async remove(key: string): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        // Skip during SSR
        if (!isBrowser) {
          return false;
        }
        await AsyncStorage.removeItem(key);
        logger.debug('Storage: Removed item');
        return true;
      }
      await SecureStore.deleteItemAsync(key);
      logger.debug('Storage: Removed item');
      return true;
    } catch (error) {
      logger.error('Storage: Failed to remove item', error);
      return false;
    }
  }

  /**
   * Get item and parse as JSON
   */
  async getObject<T>(key: string): Promise<T | null> {
    try {
      const value = await this.get(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Storage: Failed to parse JSON', error);
      return null;
    }
  }

  /**
   * Set item as JSON
   */
  async setObject<T>(key: string, value: T): Promise<boolean> {
    try {
      const jsonString = JSON.stringify(value);
      return await this.set(key, jsonString);
    } catch (error) {
      logger.error('Storage: Failed to stringify item', error);
      return false;
    }
  }

  /**
   * Clear all storage (use with caution)
   */
  async clear(): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        localStorage.clear();
        logger.info('Storage: Cleared all data');
        return true;
      }
      // SecureStore doesn't have clear all - implement key tracking if needed
      logger.warn('Storage: Clear all not implemented for native');
      return false;
    } catch (error) {
      logger.error('Storage: Failed to clear', error);
      return false;
    }
  }
}

export const storageService = new StorageService();
