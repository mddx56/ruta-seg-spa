import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { useRealtimeStore } from '@/stores/realtime-store';
import { realtimeService } from '@/services/realtime-service';
import type { DeviceSocketEvent } from '@/types/categorized-device';
import {
  buildWsUrl,
  WS_CLOSE_TOKEN_EXPIRED,
  WS_CLOSE_INVALID_TOKEN,
  WS_CLOSE_TENANT_NOT_RESOLVED,
  WS_CLOSE_CONNECTION_LIMIT,
  nextReconnectDelay,
  refreshAuthTokenShared,
  SessionExpiredError,
} from '@/lib/realtime-ws';

const RESYNC_INTERVAL_MS = 60_000;
const INITIAL_FETCH_RETRY_BASE_MS = 5_000;
const INITIAL_FETCH_RETRY_MAX_MS = 30_000;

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
  const wsRef              = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const initialFetchTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const retryCountRef      = useRef(0);
  const initialFetchRetryRef = useRef(0);

  useEffect(() => {
    let mounted = true;

    // Acciones estables leídas una vez: evita suscribir esta página a cada cambio del store.
    const { getToken, logout } = useAuthStore.getState();
    const { setInitialDevices, updateDeviceFromSocket, setLoading, setError } =
      useRealtimeStore.getState();

    function scheduleInitialFetchRetry() {
      if (!mounted) return;
      clearTimeout(initialFetchTimeoutRef.current);
      const delay = Math.min(
        INITIAL_FETCH_RETRY_BASE_MS * Math.pow(2, initialFetchRetryRef.current),
        INITIAL_FETCH_RETRY_MAX_MS,
      );
      initialFetchRetryRef.current += 1;
      initialFetchTimeoutRef.current = setTimeout(fetchInitialData, delay);
    }

    async function fetchInitialData(silent = false) {
      try {
        if (!silent) setLoading(true);
        const data = await realtimeService.getCategorizedDevices();
        if (!mounted) return;
        setInitialDevices(data);
        initialFetchRetryRef.current = 0;
        if (!silent) setLoading(false);
        setError(null);
      } catch (err: any) {
        if (!mounted) return;
        setError(err?.message ?? 'Error al cargar dispositivos');
        if (!silent) setLoading(false);
        // Reintenta independiente del socket: el WS puede seguir conectado sin volver a llamar onopen.
        scheduleInitialFetchRetry();
      }
    }

    function scheduleReconnect() {
      if (!mounted) return;
      clearTimeout(reconnectTimeoutRef.current);
      const delay = nextReconnectDelay(retryCountRef.current);
      retryCountRef.current += 1;
      console.log(`[WS] Reconectando en ${delay / 1000}s...`);
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    }

    async function handleTokenExpired() {
      try {
        console.log('[WS] Token expirado — refrescando...');
        await refreshAuthTokenShared();
        console.log('[WS] Token refrescado, reconectando...');
        retryCountRef.current = 0;
        if (mounted) connect();
      } catch (err) {
        if (err instanceof SessionExpiredError) {
          logout();
        } else {
          console.warn('[WS] No se pudo refrescar el token, se reintenta:', err);
          scheduleReconnect();
        }
      }
    }

    function connect() {
      if (!mounted) return;
      const token = getToken();
      if (!token) {
        // Sin token todavía (carrera con la rehidratación de auth): reintentar en breve.
        scheduleReconnect();
        return;
      }

      const wsUrl = buildWsUrl(`/api/realtime/ws?token=${encodeURIComponent(token)}`);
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

        if (event.code === WS_CLOSE_TENANT_NOT_RESOLVED) {
          setError('Empresa no reconocida o deshabilitada.');
          return;
        }

        if (event.code === WS_CLOSE_CONNECTION_LIMIT) {
          setError('Demasiadas conexiones abiertas. Cierra otras pestañas o ventanas y recarga.');
          return;
        }

        // Normal disconnect — exponential backoff
        console.log('[WS] Desconectado. Intentando reconectar...');
        scheduleReconnect();
      };
    }

    connect();

    const resyncTimer = setInterval(() => fetchInitialData(true), RESYNC_INTERVAL_MS);
    const resyncOnVisible = () => {
      if (document.visibilityState === 'visible') fetchInitialData(true);
    };
    document.addEventListener('visibilitychange', resyncOnVisible);

    return () => {
      mounted = false;
      clearInterval(resyncTimer);
      document.removeEventListener('visibilitychange', resyncOnVisible);
      clearTimeout(reconnectTimeoutRef.current);
      clearTimeout(initialFetchTimeoutRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []); // Solo en mount
}
