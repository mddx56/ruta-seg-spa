import { useEffect } from 'react';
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
// Los mensajes que llegan juntos se aplican de una vez para redibujar una sola vez.
const SOCKET_BATCH_MS = 250;

function startRealtime(): () => void {
  let socket: WebSocket | null = null;
  let reconnectTimeout: ReturnType<typeof setTimeout> | undefined;
  let initialFetchTimeout: ReturnType<typeof setTimeout> | undefined;
  let retryCount = 0;
  let initialFetchRetry = 0;
  let mounted = true;

  // Acciones estables leídas una vez: evita suscribir esta página a cada cambio del store.
  const { getToken, logout } = useAuthStore.getState();
  const { setInitialDevices, applySocketUpdates, setLoading, setError } =
    useRealtimeStore.getState();
  let pending: DeviceSocketEvent['data'][] = [];
  let batchTimer: ReturnType<typeof setTimeout> | undefined;

  function queueUpdate(update: DeviceSocketEvent['data']) {
    pending.push(update);
    batchTimer ??= setTimeout(() => {
      batchTimer = undefined;
      applySocketUpdates(pending);
      pending = [];
    }, SOCKET_BATCH_MS);
  }

  function scheduleInitialFetchRetry() {
    if (!mounted) return;
    clearTimeout(initialFetchTimeout);
    const delay = Math.min(
      INITIAL_FETCH_RETRY_BASE_MS * Math.pow(2, initialFetchRetry),
      INITIAL_FETCH_RETRY_MAX_MS,
    );
    initialFetchRetry += 1;
    initialFetchTimeout = setTimeout(fetchInitialData, delay);
  }

  async function fetchInitialData(silent = false) {
    try {
      if (!silent) setLoading(true);
      const data = await realtimeService.getCategorizedDevices();
      if (!mounted) return;
      setInitialDevices(data);
      initialFetchRetry = 0;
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
    clearTimeout(reconnectTimeout);
    const delay = nextReconnectDelay(retryCount);
    retryCount += 1;
    console.log(`[WS] Reconectando en ${delay / 1000}s...`);
    reconnectTimeout = setTimeout(connect, delay);
  }

  async function handleTokenExpired() {
    try {
      console.log('[WS] Token expirado — refrescando...');
      await refreshAuthTokenShared();
      console.log('[WS] Token refrescado, reconectando...');
      retryCount = 0;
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
    socket = ws;

    ws.onopen = () => {
      console.log('[WS] Conectado al canal de tiempo real');
      retryCount = 0; // reset backoff on successful connect
      fetchInitialData();
    };

    ws.onmessage = (event) => {
      // La API junta los mensajes pendientes en un envío, uno por línea.
      for (const line of String(event.data).split('\n')) {
        try {
          const msg: DeviceSocketEvent = JSON.parse(line);
          if (msg.event === 'DEVICE_UPDATED') {
            queueUpdate(msg.data);
          }
        } catch {
          // mensaje inválido, ignorar
        }
      }
    };

    ws.onerror = (err) => {
      console.warn('[WS] Error de conexión:', err);
      ws.close(); // Forzamos el cierre para activar onclose y la reconexión
    };

    ws.onclose = (event) => {
      socket = null;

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
  // No espera al socket: si tarda o no abre, los equipos se ven igual.
  fetchInitialData();

  const resyncTimer = setInterval(() => fetchInitialData(true), RESYNC_INTERVAL_MS);
  const resyncOnVisible = () => {
    if (document.visibilityState === 'visible') fetchInitialData(true);
  };
  document.addEventListener('visibilitychange', resyncOnVisible);

  return () => {
    mounted = false;
    clearInterval(resyncTimer);
    clearTimeout(batchTimer);
    document.removeEventListener('visibilitychange', resyncOnVisible);
    clearTimeout(reconnectTimeout);
    clearTimeout(initialFetchTimeout);
    if (socket) {
      socket.onclose = null;
      socket.onerror = null;
      socket.close();
      socket = null;
    }
  };
}

let consumers = 0;
let stopRealtime: (() => void) | undefined;

/**
 * Mantiene el store de equipos al día: carga GET /api/devices/categories y aplica DEVICE_UPDATED.
 * Todos los que lo usan comparten una sola conexión, que se cierra al desmontarse el último.
 */
export function useRealtimeDevices() {
  useEffect(() => {
    if (consumers++ === 0) stopRealtime = startRealtime();
    return () => {
      if (--consumers === 0) stopRealtime?.();
    };
  }, []);
}
