import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/stores/auth-store';
import { getNotifications } from '@/services/notification-center-service';
import { NOTIFICATIONS_KEY } from '@/hooks/use-notification-center';
import type { NotificationItem } from '@/types/notifications';
import {
  buildWsUrl,
  nextReconnectDelay,
  refreshAuthTokenShared,
  SessionExpiredError,
  WS_CLOSE_INVALID_TOKEN,
  WS_CLOSE_TENANT_NOT_RESOLVED,
  WS_CLOSE_TOKEN_EXPIRED,
} from '@/lib/realtime-ws';

const EVENT_NAME = 'USER_NOTIFICATION';
const TOAST_FETCH_SIZE = 10;

function showToast(notification: NotificationItem) {
  const text = `${notification.title}: ${notification.message}`;
  if (notification.level === 'critical') {
    toast.error(text, { duration: 10_000 });
  } else {
    toast(text, { icon: notification.level === 'warning' ? '⚠️' : '🔔', duration: 6_000 });
  }
}

/**
 * Escucha USER_NOTIFICATION en el WebSocket privado. Los admins del tenant reciben también los
 * eventos de otros usuarios y el evento no trae user_id, así que no se confía en su contenido:
 * solo avisa que hay algo nuevo y el toast sale de volver a consultar la bandeja propia.
 * Montar una sola vez, en el shell de la app.
 */
export function useNotificationsSocket() {
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const retryCountRef = useRef(0);
  const seenIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    let mounted = true;
    const { getToken, logout } = useAuthStore.getState();

    async function refreshAndToast() {
      try {
        const page = await getNotifications({ unread: true, per_page: TOAST_FETCH_SIZE });
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
        if (!mounted) return;

        // La primera consulta solo registra lo que ya estaba sin leer, para no avisar de lo viejo.
        if (seenIdsRef.current === null) {
          seenIdsRef.current = new Set(page.items.map((item) => item.id));
          return;
        }
        for (const item of page.items) {
          if (!seenIdsRef.current.has(item.id)) {
            seenIdsRef.current.add(item.id);
            showToast(item);
          }
        }
      } catch {
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
      }
    }

    function scheduleReconnect() {
      if (!mounted) return;
      clearTimeout(reconnectTimeoutRef.current);
      const delay = nextReconnectDelay(retryCountRef.current);
      retryCountRef.current += 1;
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    }

    async function handleTokenExpired() {
      try {
        await refreshAuthTokenShared();
        retryCountRef.current = 0;
        if (mounted) connect();
      } catch (err) {
        if (err instanceof SessionExpiredError) {
          logout();
        } else {
          scheduleReconnect();
        }
      }
    }

    function connect() {
      if (!mounted) return;
      const token = getToken();
      if (!token) {
        scheduleReconnect();
        return;
      }

      const ws = new WebSocket(buildWsUrl(`/api/realtime/ws?token=${encodeURIComponent(token)}`));
      wsRef.current = ws;

      ws.onopen = () => {
        retryCountRef.current = 0;
        refreshAndToast();
      };

      ws.onmessage = (event) => {
        // El canal también lleva cada posición de la flota: se descarta barato antes de parsear.
        if (typeof event.data !== 'string' || !event.data.includes(EVENT_NAME)) return;
        refreshAndToast();
      };

      ws.onerror = () => ws.close();

      ws.onclose = (event) => {
        wsRef.current = null;
        if (event.code === WS_CLOSE_TOKEN_EXPIRED) {
          handleTokenExpired();
          return;
        }
        if (event.code === WS_CLOSE_INVALID_TOKEN) {
          logout();
          return;
        }
        if (event.code === WS_CLOSE_TENANT_NOT_RESOLVED) return;
        scheduleReconnect();
      };
    }

    connect();

    return () => {
      mounted = false;
      clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [queryClient]);
}
