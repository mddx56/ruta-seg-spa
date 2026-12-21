import { getEnvVariables } from '@/lib/get-env';
import { refreshSession } from '@/lib/session';
import { appendTenantQuery } from '@/lib/tenant';

// Compartido por los 3 hooks de WebSocket (devices, alertas de micros, mapa en vivo).
function resolveWsUrl(): string {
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
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}`;
}

export const WS_BASE_URL = resolveWsUrl();

// Close codes enviados por el servidor.
export const WS_CLOSE_TOKEN_EXPIRED = 4001;
export const WS_CLOSE_INVALID_TOKEN = 4002;
// Reconectar no sirve: el tenant no existe o está deshabilitado hasta que alguien lo corrija.
export const WS_CLOSE_TENANT_NOT_RESOLVED = 4003;
// El usuario ya tiene el máximo de conexiones abiertas: reintentar solo empeora el problema.
export const WS_CLOSE_CONNECTION_LIMIT = 4004;

// El navegador no puede mandar headers en un WebSocket: el tenant viaja como ?tenant=.
export function buildWsUrl(path: string): string {
  return appendTenantQuery(`${WS_BASE_URL}${path}`);
}

const RECONNECT_BASE_MS = 3_000;
const RECONNECT_MAX_MS = 30_000;

export function nextReconnectDelay(retryCount: number): number {
  return Math.min(RECONNECT_BASE_MS * Math.pow(2, retryCount), RECONNECT_MAX_MS);
}

export { SessionExpiredError } from '@/lib/session';

// El refresh lo hace un único módulo para que HTTP, WebSockets y pestañas no compitan por el mismo refresh token.
export function refreshAuthTokenShared(): Promise<string> {
  return refreshSession();
}
