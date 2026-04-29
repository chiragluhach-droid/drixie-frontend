/**
 * Professional Logger Service
 * Replaces all console.log/error calls throughout the app
 * Supports different log levels and production error tracking
 */

import { appConfig } from '@/src/config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_COLORS = {
  debug: '\x1b[36m', // Cyan
  info: '\x1b[32m',  // Green
  warn: '\x1b[33m',  // Yellow
  error: '\x1b[31m', // Red
  reset: '\x1b[0m',  // Reset
};

class Logger {
  private logLevel: LogLevel;
  private enabled: boolean;

  constructor() {
    this.logLevel = (appConfig.logging?.level || 'debug') as LogLevel;
    this.enabled = appConfig.logging?.enabled ?? true;
  }

  /**
   * Debug level logging - development only
   * Use for detailed debugging information
   */
  debug(message: string, ...args: any[]) {
    if (this.shouldLog('debug')) {
      const timestamp = this.getTimestamp();
      console.log(
        `${LOG_COLORS.debug}[DEBUG]${LOG_COLORS.reset} ${timestamp} ${message}`,
        ...args
      );
    }
  }

  /**
   * Info level logging - general information
   * Use for important flow information
   */
  info(message: string, ...args: any[]) {
    if (this.shouldLog('info')) {
      const timestamp = this.getTimestamp();
      console.log(
        `${LOG_COLORS.info}[INFO]${LOG_COLORS.reset} ${timestamp} ${message}`,
        ...args
      );
    }
  }

  /**
   * Warning level logging
   * Use for recoverable issues that should be addressed
   */
  warn(message: string, ...args: any[]) {
    if (this.shouldLog('warn')) {
      const timestamp = this.getTimestamp();
      console.warn(
        `${LOG_COLORS.warn}[WARN]${LOG_COLORS.reset} ${timestamp} ${message}`,
        ...args
      );
    }
  }

  /**
   * Error level logging
   * Use for errors that need attention
   * In production, these should be sent to error tracking service
   */
  error(message: string, error?: any) {
    if (this.shouldLog('error')) {
      const timestamp = this.getTimestamp();
      console.error(
        `${LOG_COLORS.error}[ERROR]${LOG_COLORS.reset} ${timestamp} ${message}`,
        error
      );

      // TODO: In production, send to Sentry/Crashlytics
      if (appConfig.env === 'production') {
        // this.sendToErrorTracking(message, error);
      }
    }
  }

  /**
   * Check if message should be logged based on current log level
   */
  private shouldLog(level: LogLevel): boolean {
    if (!this.enabled) return false;

    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);

    return messageLevelIndex >= currentLevelIndex;
  }

  /**
   * Get formatted timestamp
   */
  private getTimestamp(): string {
    const now = new Date();
    return now.toISOString().split('T')[1].split('.')[0]; // HH:MM:SS format
  }

  /**
   * Future: Send errors to tracking service
   */
  private sendToErrorTracking(message: string, error: any) {
    // Integration with Sentry, Crashlytics, etc.
    // Sentry.captureException(error, {
    //   tags: { message },
    // });
  }
}

export const logger = new Logger();
