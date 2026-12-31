import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import {
  getNotificationPreferences,
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  updateNotificationPreferences,
} from '@/services/notification-center-service';
import type { NotificationFilters } from '@/types/notifications';

export const NOTIFICATIONS_KEY = ['notification-center'] as const;
const UNREAD_COUNT_KEY = [...NOTIFICATIONS_KEY, 'unread-count'] as const;
const PREFERENCES_KEY = [...NOTIFICATIONS_KEY, 'preferences'] as const;

// Respaldo por si el WebSocket se cae: el contador se refresca solo cada minuto.
const UNREAD_COUNT_REFRESH_MS = 60_000;

export function useUnreadCount() {
  return useQuery({
    queryKey: UNREAD_COUNT_KEY,
    queryFn: getUnreadCount,
    refetchInterval: UNREAD_COUNT_REFRESH_MS,
  });
}

export function useNotifications(filters: NotificationFilters, enabled = true) {
  return useQuery({
    queryKey: [...NOTIFICATIONS_KEY, 'list', filters],
    queryFn: () => getNotifications(filters),
    enabled,
    placeholderData: (previous) => previous,
  });
}

function useInvalidateNotifications() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
}

export function useMarkRead() {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: invalidate,
    onError: (error: Error) => toast.error(error.message || 'No se pudo marcar como leída.'),
  });
}

export function useMarkAllRead() {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: invalidate,
    onError: (error: Error) => toast.error(error.message || 'No se pudo marcar como leídas.'),
  });
}

export function useNotificationPreferences() {
  return useQuery({ queryKey: PREFERENCES_KEY, queryFn: getNotificationPreferences });
}

/** Códigos que el usuario no recibe: la misma respuesta del servidor que filtra el push. */
export function useDisabledTypeCodes(): string[] {
  const { data } = useNotificationPreferences();
  return useMemo(() => (data ?? []).filter((preference) => !preference.enabled).map((preference) => preference.code), [data]);
}

export function useUpdatePreference() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (preference: { notification_type_id: string; enabled: boolean }) =>
      updateNotificationPreferences([preference]),
    onSuccess: (preferences) => queryClient.setQueryData(PREFERENCES_KEY, preferences),
    onError: (error: Error) => toast.error(error.message || 'No se pudo guardar la preferencia.'),
  });
}
