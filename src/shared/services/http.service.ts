/**
 * Professional HTTP Client Service
 * Centralized Axios instance with interceptors, error handling, and logging
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { appConfig } from '@/src/config';
import { logger } from './logger.service';
import { storageService } from './storage.service';

export interface ApiErrorResponse {
  message: string;
  code?: string;
  status?: number;
  data?: any;
}

class HttpService {
  private instance: AxiosInstance;
  private authToken: string | null = null;

  constructor() {
    this.instance = axios.create({
      baseURL: appConfig.api.baseUrl,
      timeout: appConfig.api.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
    this.loadAuthToken();
  }

  /**
   * Load stored auth token on initialization
   */
  private async loadAuthToken() {
    try {
      const token = await storageService.get('authToken');
      if (token) {
        this.authToken = token;
        logger.debug('Auth token loaded from storage');
      }
    } catch (error) {
      logger.error('Failed to load auth token', error);
    }
  }

  /**
   * Set authentication token for all future requests
   */
  setAuthToken(token: string) {
    this.authToken = token;
    logger.debug('Auth token set');
  }

  /**
   * Clear authentication token
   */
  clearAuthToken() {
    this.authToken = null;
    logger.debug('Auth token cleared');
  }

  /**
   * Setup request and response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor - add auth token
    this.instance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        // Dynamically load auth token from storage on each request
        const token = await storageService.get('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Let Axios set the multipart boundary for FormData uploads
        const isFormData = typeof FormData !== 'undefined' && config.data instanceof FormData;
        const isFormDataLike =
          !isFormData &&
          !!config.data &&
          typeof config.data === 'object' &&
          typeof (config.data as any).append === 'function';
        if ((isFormData || isFormDataLike) && config.headers) {
          const headers = config.headers as any;
          if (typeof headers.set === 'function') {
            headers.set('Content-Type', undefined);
          } else {
            delete headers['Content-Type'];
            delete headers['content-type'];
          }
        }

        logger.debug(`HTTP Request: ${config.method?.toUpperCase()} ${config.url}`);

        return config;
      },
      (error: AxiosError) => {
        logger.error('HTTP Request Error:', { message: error.message });
        return Promise.reject(this.normalizeError(error));
      }
    );

    // Response interceptor - handle errors
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        logger.debug(`HTTP Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        const normalizedError = this.normalizeError(error);
        logger.error('HTTP Response Error:', {
          message: normalizedError.message,
          code: normalizedError.code,
          status: normalizedError.status,
        });

        // Handle 401 Unauthorized - clear token and redirect to login
        if (error.response?.status === 401) {
          this.clearAuthToken();
          storageService.remove('authToken');
          // TODO: Trigger navigation to login screen
        }

        return Promise.reject(normalizedError);
      }
    );
  }

  /**
   * Normalize axios errors to consistent format
   */
  private normalizeError(error: AxiosError): ApiErrorResponse {
    if (error.response) {
      // Server responded with error status
      return {
        message: (error.response.data as any)?.message || error.message,
        code: (error.response.data as any)?.code,
        status: error.response.status,
        data: error.response.data,
      };
    } else if (error.request) {
      // Request made but no response
      return {
        message: 'Network error - please check your connection',
        code: 'NETWORK_ERROR',
        status: 0,
      };
    } else {
      // Error setting up request
      return {
        message: error.message || 'An unexpected error occurred',
        code: 'REQUEST_ERROR',
      };
    }
  }

  /**
   * GET request
   */
  async get<T = any>(url: string, config?: any): Promise<AxiosResponse<T>> {
    return this.instance.get<T>(url, config);
  }

  /**
   * POST request
   */
  async post<T = any>(url: string, data?: any, config?: any): Promise<AxiosResponse<T>> {
    return this.instance.post<T>(url, data, config);
  }

  /**
   * PUT request
   */
  async put<T = any>(url: string, data?: any, config?: any): Promise<AxiosResponse<T>> {
    return this.instance.put<T>(url, data, config);
  }

  /**
   * DELETE request
   */
  async delete<T = any>(url: string, config?: any): Promise<AxiosResponse<T>> {
    return this.instance.delete<T>(url, config);
  }

  /**
   * PATCH request
   */
  async patch<T = any>(url: string, data?: any, config?: any): Promise<AxiosResponse<T>> {
    return this.instance.patch<T>(url, data, config);
  }
}

// Export singleton instance
export const httpClient = new HttpService();
