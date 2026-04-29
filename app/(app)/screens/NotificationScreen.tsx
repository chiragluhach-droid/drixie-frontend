import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { Notification } from '@/models/NotificationModel';
import NotificationView from '../views/NotificationView';
import { notificationAPIService } from '@/src/shared/services/notification-api.service';
import { logger } from '@/src/shared/services';

const NotificationScreen: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const result = await notificationAPIService.fetchNotifications();
      
      if (result.success && result.data) {
        // Map API response to Notification model
        const mappedNotifications: Notification[] = result.data.map((item) => ({
          id: item.id,
          type: mapNotificationType(item.type),
          title: item.title,
          message: item.message,
        }));
        
        setNotifications(mappedNotifications);
      } else {
        logger.warn('No notifications found');
        setNotifications([]);
      }
    } catch (error) {
      logger.error('Error fetching notifications:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const mapNotificationType = (type: string): 'confirmation' | 'error' | 'warning' => {
    switch (type.toLowerCase()) {
      case 'success':
      case 'confirmation':
      case 'resolved':
        return 'confirmation';
      case 'error':
      case 'failed':
        return 'error';
      case 'warning':
      case 'pending':
      default:
        return 'warning';
    }
  };

  const clearAllNotifications = async () => {
    try {
      const result = await notificationAPIService.markAllAsRead();
      
      if (result.success) {
        setNotifications([]);
        logger.info('All notifications cleared');
      } else {
        logger.warn('Failed to clear notifications');
      }
    } catch (error) {
      logger.error('Error clearing notifications:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NotificationView 
      notifications={notifications} 
      onClearAll={clearAllNotifications} 
    />
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default NotificationScreen;
