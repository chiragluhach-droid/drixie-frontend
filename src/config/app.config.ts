/**
 * Application Configuration
 * Centralized configuration for environment-specific settings
 */

const API_BASE_URL = process.env.API_BASE_URL ?? 'https://drixie-backend.onrender.com/api/v1';
const APP_ENV = (process.env.APP_ENV ?? (__DEV__ ? 'development' : 'production')) as 'development' | 'production';
const LOG_LEVEL = (process.env.LOG_LEVEL ?? (__DEV__ ? 'debug' : 'error')) as 'debug' | 'info' | 'error';

const ENV = {
  development: {
    API_BASE_URL: API_BASE_URL,
    API_TIMEOUT: 15000,
    ENABLE_LOGGING: true,
  },
  production: {
    API_BASE_URL: API_BASE_URL,
    API_TIMEOUT: 15000,
    ENABLE_LOGGING: false,
  },
};

// Determine current environment
const currentEnv = APP_ENV;

export const config = {
  ...ENV[currentEnv],
  APP_NAME: 'AlmaMate',
  APP_VERSION: '1.0.0',
  ENV: currentEnv,
  LOG_LEVEL: LOG_LEVEL,
};

// Also export as appConfig for consistency with new code
export const appConfig = {
  api: {
    baseUrl: config.API_BASE_URL,
    timeout: config.API_TIMEOUT,
  },
  env: config.ENV,
  logging: {
    level: config.LOG_LEVEL,
    enabled: config.ENABLE_LOGGING,
  },
  app: {
    name: config.APP_NAME,
    version: config.APP_VERSION,
  },
  storageKeys: {
    authToken: 'authToken',
    userData: 'userData',
    deviceId: 'deviceId',
  },
} as const;

export default config;
