import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { useRealtimeStore } from '@/stores/realtime-store';
import { realtimeService } from '@/services/realtime-service';
import type { DeviceSocketEvent } from '@/types/categorized-device';
import { getEnvVariables } from '@/lib/get-env';

function getWsUrl(): string {
  const env = getEnvVariables();
  if (env.VITE_WS_URL) {
    return env.VITE_WS_URL;
  }
  if (env.VITE_API_URL) {
    try {
      const url = new URL(env.VITE_API_URL, window.location.origin);
      const protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${protocol}//${url.host}`;
    } catch (e) {
      console.warn('Error parsing VITE_API_URL to construct WS URL:', e);
    }
  }
  // Fallback if neither exists
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}`;
}

const WS_BASE_URL = getWsUrl();

// Close codes sent by the server
const WS_CLOSE_TOKEN_EXPIRED = 4001;
const WS_CLOSE_INVALID_TOKEN = 4002;

// Reconnect backoff constants
const RECONNECT_BASE_MS = 3_000;
const RECONNECT_MAX_MS  = 30_000;

/**
 * Hook principal de tiempo real.
 *
 * Uso:
 *   useRealtimeDevices()   ← ponlo UNA SOLA VEZ en un layout raíz o página de mapa
 *
 * Hace 2 cosas:
 *   1. Carga inicial GET /api/devices/categories → llena el store
 *   2. Abre WebSocket wss://.../api/realtime/ws?token=...
 *      → escucha DEVICE_UPDATED y actualiza solo el device afectado en el store
 *
 * Token expirado:
 *   Si el servidor cierra con código 4001 (TOKEN_EXPIRED), el hook refresca
 *   el access token automáticamente y reconecta sin intervención del usuario.
 *   Si el servidor cierra con código 4002 (INVALID_TOKEN) se hace logout.
 */
export function useRealtimeDevices() {
  const { getToken, login, logout } = useAuthStore();
  const { setInitialDevices, updateDeviceFromSocket, setLoading, setError } =
    useRealtimeStore();

  const wsRef              = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const retryCountRef      = useRef(0);
  const isRefreshingRef    = useRef(false);

  useEffect(() => {
    let mounted = true;

    async function fetchInitialData() {
      try {
        setLoading(true);
        const data = await realtimeService.getCategorizedDevices();
        if (mounted) {
          setInitialDevices(data);
          setLoading(false);
          setError(null);
        }
      } catch (err: any) {
        if (mounted) {
          setError(err?.message ?? 'Error al cargar dispositivos');
          setLoading(false);
        }
      }
    }

    function scheduleReconnect(delayMs?: number) {
      if (!mounted) return;
      clearTimeout(reconnectTimeoutRef.current);
      const delay = delayMs ?? Math.min(
        RECONNECT_BASE_MS * Math.pow(2, retryCountRef.current),
        RECONNECT_MAX_MS,
      );
      retryCountRef.current += 1;
      console.log(`[WS] Reconectando en ${delay / 1000}s...`);
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    }

    async function handleTokenExpired() {
      if (isRefreshingRef.current) return;
      isRefreshingRef.current = true;

      const REFRESH_TOKEN_KEY = 'auth_refresh_token';
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

      if (!refreshToken) {
        console.warn('[WS] No hay refresh token disponible, cerrando sesión');
        logout();
        return;
      }

      try {
        console.log('[WS] Token expirado — refrescando...');
        // Dynamic import to avoid circular dependency
        const { authService } = await import('@/services/auth-service');
        const result = await authService.refreshToken(refreshToken);

        const { access_token, refresh_token: newRefreshToken } = (result as any).data ?? result;

        // Persist new tokens in store + localStorage
        const currentUser = useAuthStore.getState().user;
        if (currentUser) {
          login(access_token, currentUser, newRefreshToken ?? refreshToken);
        } else {
          useAuthStore.setState({ token: access_token });
          localStorage.setItem('auth_token', access_token);
          if (newRefreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
        }

        console.log('[WS] Token refrescado, reconectando...');
        retryCountRef.current = 0; // reset backoff after successful refresh
        if (mounted) connect();
      } catch (err) {
        console.error('[WS] Error al refrescar token, cerrando sesión:', err);
        logout();
      } finally {
        isRefreshingRef.current = false;
      }
    }

    function connect() {
      if (!mounted) return;
      const token = getToken();
      if (!token) return;

      const wsUrl = `${WS_BASE_URL}/api/realtime/ws?token=${encodeURIComponent(token)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WS] Conectado al canal de tiempo real');
        retryCountRef.current = 0; // reset backoff on successful connect
        fetchInitialData();
      };

      ws.onmessage = (event) => {
        try {
          const msg: DeviceSocketEvent = JSON.parse(event.data);
          if (msg.event === 'DEVICE_UPDATED') {
            updateDeviceFromSocket(msg.data);
          }
        } catch {
          // mensaje inválido, ignorar
        }
      };

      ws.onerror = (err) => {
        console.warn('[WS] Error de conexión:', err);
        ws.close(); // Forzamos el cierre para activar onclose y la reconexión
      };

      ws.onclose = (event) => {
        wsRef.current = null;

        if (event.code === WS_CLOSE_TOKEN_EXPIRED) {
          console.log('[WS] Servidor cerró con TOKEN_EXPIRED (4001)');
          handleTokenExpired();
          return;
        }

        if (event.code === WS_CLOSE_INVALID_TOKEN) {
          console.warn('[WS] Servidor cerró con INVALID_TOKEN (4002), cerrando sesión');
          logout();
          return;
        }

        // Normal disconnect — exponential backoff
        console.log('[WS] Desconectado. Intentando reconectar...');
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
  }, []); // Solo en mount
}
