import { getEnvVariables } from '@/lib/get-env';
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { getTenantSlug, TENANT_HEADER } from '@/lib/tenant';
import { ACCESS_ERROR_CODES, ACCESS_STALE_EVENT } from '@/lib/permissions';
import {
  SessionExpiredError,
  currentAccessToken,
  endSession,
  hasRefreshToken,
  isTokenFresh,
  refreshSession,
} from '@/lib/session';

const { VITE_API_URL } = getEnvVariables();

const AUTH_ENDPOINT = /\/auth\/(login|refresh|signup|send-|verify-|reset-|google)/;

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

// Un 403 por permiso o módulo indica que lo que el SPA cree que puede hacer ya no coincide con la API.
const notifyIfAccessChanged = (error: AxiosError) => {
  const code = (error.response?.data as { error?: string } | undefined)?.error;
  if (error.response?.status === 403 && ACCESS_ERROR_CODES.some((known) => known === code)) {
    window.dispatchEvent(new Event(ACCESS_STALE_EVENT));
  }
};

const fetchClient = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: VITE_API_URL,
  });

  instance.interceptors.request.use(
    async (config) => {
      let token = currentAccessToken();

      // Si el token está por vencer se renueva antes de enviar, para no gastar un 401 por request.
      if (token && !isTokenFresh(token) && hasRefreshToken() && !AUTH_ENDPOINT.test(config.url ?? '')) {
        try {
          token = await refreshSession(token);
        } catch (error) {
          if (error instanceof SessionExpiredError) endSession();
          // Fallo temporal: se envía igual y el 401, si llega, se reintenta abajo.
        }
      }

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      const tenantSlug = getTenantSlug();
      if (tenantSlug) {
        config.headers[TENANT_HEADER] = tenantSlug;
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      notifyIfAccessChanged(error);
      const originalRequest = error.config as RetriableConfig | undefined;
      const sentAuthorization = originalRequest?.headers?.Authorization;

      // Un 401 sin sesión (login con clave mala, endpoints de auth) no es un token vencido.
      if (
        error.response?.status !== 401 ||
        !originalRequest ||
        originalRequest._retry ||
        !sentAuthorization ||
        AUTH_ENDPOINT.test(originalRequest.url ?? '')
      ) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      const sentToken = String(sentAuthorization).replace(/^Bearer\s+/i, '');

      try {
        const token = await refreshSession(sentToken);
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return instance(originalRequest);
      } catch (refreshError) {
        // Solo se cierra sesión si la API confirmó que terminó; un fallo de red no saca al usuario.
        if (refreshError instanceof SessionExpiredError) endSession();
        return Promise.reject(error);
      }
    }
  );

  return instance;
};

const instance = fetchClient();

export default instance;
