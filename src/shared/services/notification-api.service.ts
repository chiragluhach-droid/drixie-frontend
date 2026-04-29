/**
 * Notification API Service
 * Simple service to fetch and manage notifications
 */

import { httpClient, logger } from '@/src/shared/services';
import { API_ENDPOINTS } from '@/src/config';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  queryId?: string;
  read: boolean;
  createdAt: string;
}

class NotificationAPIService {
  /**
   * Fetch all notifications
   */
  async fetchNotifications(): Promise<{ success: boolean; data?: NotificationItem[] }> {
    try {
      const response = await httpClient.get(API_ENDPOINTS.NOTIFICATIONS.LIST);
      
      if (response.data?.data) {
        const notifications = Array.isArray(response.data.data) 
          ? response.data.data 
          : response.data.data.data || [];
        
        return { success: true, data: notifications };
      }
      
      return { success: true, data: [] };
    } catch (error) {
      logger.error('Failed to fetch notifications:', error);
      return { success: false, data: [] };
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<{ success: boolean }> {
    try {
      const endpoint = API_ENDPOINTS.NOTIFICATIONS.MARK_READ.replace(':id', notificationId);
      await httpClient.post(endpoint);
      logger.info('Notification marked as read:', notificationId);
      return { success: true };
    } catch (error) {
      logger.error('Failed to mark notification as read:', error);
      return { success: false };
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<{ success: boolean }> {
    try {
      await httpClient.post(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
      logger.info('All notifications marked as read');
      return { success: true };
    } catch (error) {
      logger.error('Failed to mark all notifications as read:', error);
      return { success: false };
    }
  }
}

export const notificationAPIService = new NotificationAPIService();
