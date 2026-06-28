import { apiClient } from './client';
import type { AppNotification } from '../types';

type NotificationsEnvelope = {
  notifications: AppNotification[];
  unreadCount: number;
};

type NotificationEnvelope = {
  notification: AppNotification | null;
};

export const notificationsApi = {
  list: async (): Promise<NotificationsEnvelope> => {
    const { data } = await apiClient.get<NotificationsEnvelope>('/notifications');
    return data;
  },

  markAllRead: async (): Promise<NotificationsEnvelope> => {
    const { data } = await apiClient.patch<NotificationsEnvelope>('/notifications/read-all');
    return data;
  },

  markRead: async (notificationId: string): Promise<AppNotification | null> => {
    const { data } = await apiClient.patch<NotificationEnvelope>(`/notifications/${notificationId}/read`);
    return data.notification;
  },

  registerPushToken: async (payload: { token: string; platform: 'ios' | 'android' | 'web' | 'unknown' }) => {
    await apiClient.post('/users/me/push-tokens', payload);
  },
};
