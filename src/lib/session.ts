import axios from 'axios';
import { getEnvVariables } from '@/lib/get-env';
import { tenantHeaders } from '@/lib/tenant';
import { useAuthStore } from '@/stores/auth-store';
import type { User } from '@/types/auth';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_KEY = 'auth_user';

const LOCK_NAME = 'auth-refresh';
const REFRESH_TIMEOUT_MS = 15_000;
const MAX_ATTEMPTS = 4;
const RETRY_BASE_MS = 1_000;
// Se renueva antes de que venza para que casi ningún request llegue con un token caducado.
const PROACTIVE_MARGIN_MS = 5 * 60_000;
const REQUEST_MARGIN_MS = 30_000;
const MIN_TIMER_MS = 5_000;
// La API responde 401 solo cuando la sesión de verdad terminó; cualquier otro fallo es temporal.
const DEFINITIVE_STATUSES = [400, 401, 403];

export class SessionExpiredError extends Error {
  constructor(message = 'Tu sesión venció. Inicia sesión de nuevo.') {
    super(message);
    this.name = 'SessionExpiredError';
  }
}

export function tokenExpiresAt(token: string | null | undefined): number | null {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof claims.exp === 'number' ? claims.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenFresh(token: string | null | undefined, marginMs = REQUEST_MARGIN_MS): boolean {
  const expiresAt = tokenExpiresAt(token);
  return expiresAt !== null && expiresAt - Date.now() > marginMs;
}

// localStorage es compartido entre pestañas: es la fuente más reciente, la memoria puede estar atrasada.
export function currentAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) || useAuthStore.getState().token;
}

export function hasRefreshToken(): boolean {
  return !!localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function endSession(): void {
  useAuthStore.getState().logout();
}

function readStoredUser(): User | null {
  const inMemory = useAuthStore.getState().user;
  if (inMemory) return inMemory;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function persistTokens(accessToken: string, refreshToken: string) {
  const user = readStoredUser();
  if (user) {
    useAuthStore.getState().login(accessToken, user, refreshToken);
    return;
  }
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  useAuthStore.setState({ token: accessToken, isAuthenticated: true });
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function requestNewTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
  const { VITE_API_URL } = getEnvVariables();
  let lastError: unknown;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await axios.post(
        `${VITE_API_URL.replace(/\/+$/, '')}/auth/refresh`,
        { refresh_token: refreshToken },
        { headers: tenantHeaders(), timeout: REFRESH_TIMEOUT_MS },
      );
      const data = response.data?.data;
      if (!data?.access_token) throw new Error('Respuesta de renovación inválida');
      return { accessToken: data.access_token, refreshToken: data.refresh_token || refreshToken };
    } catch (error) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      if (status !== undefined && DEFINITIVE_STATUSES.includes(status)) {
        throw new SessionExpiredError();
      }
      lastError = error;
      // Reintentar con el mismo refresh token es seguro: la API tolera repetirlo un minuto tras rotarlo.
      if (attempt < MAX_ATTEMPTS - 1) await sleep(RETRY_BASE_MS * 2 ** attempt);
    }
  }
  throw lastError;
}

async function performRefresh(staleToken: string | null): Promise<string> {
  // Otra pestaña pudo renovar mientras esperábamos el candado: se reutiliza su token.
  const stored = localStorage.getItem(TOKEN_KEY);
  if (stored && stored !== staleToken && isTokenFresh(stored)) {
    if (useAuthStore.getState().token !== stored) useAuthStore.setState({ token: stored, isAuthenticated: true });
    return stored;
  }

  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) throw new SessionExpiredError();

  const tokens = await requestNewTokens(refreshToken);
  persistTokens(tokens.accessToken, tokens.refreshToken);
  return tokens.accessToken;
}

function runExclusive<T>(task: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  if (!locks) return task();
  return locks.request(LOCK_NAME, task) as Promise<T>;
}

let inFlight: Promise<string> | null = null;

/**
 * Único punto que renueva la sesión (HTTP, WebSockets y temporizador): un solo refresh a la vez
 * en la pestaña y, con Web Locks, en todas las pestañas. Rechaza con SessionExpiredError solo
 * cuando la API confirma que la sesión terminó; cualquier otro error es temporal.
 */
export function refreshSession(staleToken?: string | null): Promise<string> {
  if (!inFlight) {
    const stale = staleToken ?? currentAccessToken();
    inFlight = runExclusive(() => performRefresh(stale)).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

async function ensureFreshSession(): Promise<void> {
  const token = currentAccessToken();
  if (!token || !hasRefreshToken() || isTokenFresh(token, PROACTIVE_MARGIN_MS)) return;
  try {
    await refreshSession(token);
  } catch (error) {
    if (error instanceof SessionExpiredError) endSession();
  }
}

/** Renueva antes del vencimiento, al volver a la pestaña o a la red, y sincroniza el login/logout entre pestañas. */
export function startSessionKeeper(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const schedule = () => {
    clearTimeout(timer);
    const expiresAt = tokenExpiresAt(currentAccessToken());
    if (expiresAt === null || !hasRefreshToken()) return;
    const delay = Math.max(expiresAt - Date.now() - PROACTIVE_MARGIN_MS, MIN_TIMER_MS);
    timer = setTimeout(() => {
      void ensureFreshSession().finally(schedule);
    }, delay);
  };

  const check = () => {
    void ensureFreshSession().finally(schedule);
  };

  const onVisibility = () => {
    if (document.visibilityState === 'visible') check();
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== TOKEN_KEY) return;
    if (event.newValue) {
      if (useAuthStore.getState().token !== event.newValue) {
        useAuthStore.setState({ token: event.newValue, isAuthenticated: true });
      }
      schedule();
    } else if (useAuthStore.getState().isAuthenticated) {
      endSession();
    }
  };

  const unsubscribe = useAuthStore.subscribe((state, previous) => {
    if (state.token !== previous.token) schedule();
  });

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('online', check);
  window.addEventListener('focus', check);
  window.addEventListener('storage', onStorage);
  check();

  return () => {
    clearTimeout(timer);
    unsubscribe();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('online', check);
    window.removeEventListener('focus', check);
    window.removeEventListener('storage', onStorage);
  };
}
