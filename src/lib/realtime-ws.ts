import { getEnvVariables } from '@/lib/get-env';
import { useAuthStore } from '@/stores/auth-store';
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

const REFRESH_TOKEN_KEY = 'auth_refresh_token';

// Coalescea refrescos concurrentes entre los distintos hooks de WS.
let inFlightRefresh: Promise<string> | null = null;

async function doRefresh(): Promise<string> {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) {
    throw new Error('No hay refresh token disponible');
  }

  // Import dinámico para evitar dependencia circular con auth-service.
  const { authService } = await import('@/services/auth-service');
  const result = await authService.refreshToken(refreshToken);
  const { access_token, refresh_token: newRefreshToken } = result.data;

  const { login, user } = useAuthStore.getState();
  if (user) {
    login(access_token, user, newRefreshToken ?? refreshToken);
  } else {
    useAuthStore.setState({ token: access_token });
    localStorage.setItem('auth_token', access_token);
    if (newRefreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
  }

  return access_token as string;
}

export function refreshAuthTokenShared(): Promise<string> {
  if (!inFlightRefresh) {
    inFlightRefresh = doRefresh().finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}
