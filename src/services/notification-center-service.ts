import { apiClient } from '@/services/api-client';
import type {
  NotificationFilters,
  NotificationPage,
  NotificationPreference,
  NotificationType,
  NotificationTypePayload,
} from '@/types/notifications';

export const getNotifications = (filters: NotificationFilters = {}) =>
  apiClient.get<NotificationPage>('/notification-center', { params: filters });

export const getUnreadCount = async () =>
  (await apiClient.get<{ unread: number }>('/notification-center/unread-count')).unread;

export const markNotificationRead = (id: string) => apiClient.patch<null>(`/notification-center/${id}/read`);

export const markAllNotificationsRead = () => apiClient.patch<{ updated: number }>('/notification-center/read-all');

export const getNotificationPreferences = () =>
  apiClient.get<NotificationPreference[]>('/notification-center/preferences');

export const updateNotificationPreferences = (preferences: { notification_type_id: string; enabled: boolean }[]) =>
  apiClient.put<NotificationPreference[]>('/notification-center/preferences', { preferences });

export const getNotificationTypes = (includeInactive = false) =>
  apiClient.get<NotificationType[]>('/notification-types', {
    params: includeInactive ? { include_inactive: true } : undefined,
  });

export const createNotificationType = (payload: NotificationTypePayload) =>
  apiClient.post<NotificationType>('/notification-types', payload);

export const updateNotificationType = (id: string, payload: NotificationTypePayload) =>
  apiClient.put<NotificationType>(`/notification-types/${id}`, payload);

export const toggleNotificationTypeStatus = (id: string) =>
  apiClient.patch<NotificationType>(`/notification-types/${id}/status`);
