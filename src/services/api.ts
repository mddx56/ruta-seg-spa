import { getEnvVariables } from '@/lib/get-env';
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth-store';
import { getTenantSlug, tenantHeaders, TENANT_HEADER } from '@/lib/tenant';

const { VITE_API_URL } = getEnvVariables();

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_KEY = 'auth_user';

const fetchClient = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: VITE_API_URL,
  });

  instance.interceptors.request.use(
    async (config) => {
      const token = useAuthStore.getState().token || localStorage.getItem(TOKEN_KEY);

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

  interface QueuedRequest {
    resolve: (token: string) => void;
    reject: (reason: unknown) => void;
  }
  type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

  let isRefreshing = false;
  let failedQueue: QueuedRequest[] = [];

  const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach((prom) => {
      if (error || !token) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });

    failedQueue = [];
  };

  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as RetriableConfig;

      if (error?.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise(function (resolve, reject) {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers['Authorization'] = `Bearer ${token}`;
              return instance(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

        if (!refreshToken) {
          useAuthStore.getState().logout();
          window.location.href = '/login';
          return Promise.reject(error);
        }

        try {
          // 1. Llamar al backend para refrescar tokens
          const response = await axios.post(
            `${VITE_API_URL}/auth/refresh`,
            { refresh_token: refreshToken },
            { headers: tenantHeaders() }
          );

          const { access_token, refresh_token: new_refresh_token } = response.data.data;

          // 2. Guardar nuevos tokens siempre
          localStorage.setItem(TOKEN_KEY, access_token);
          if (new_refresh_token) {
            localStorage.setItem(REFRESH_TOKEN_KEY, new_refresh_token);
          }

          let currentUser = useAuthStore.getState().user;

          if (!currentUser) {
            const storedUser = localStorage.getItem(USER_KEY);
            if (storedUser) {
              try {
                currentUser = JSON.parse(storedUser);
              } catch {
                // un usuario guardado ilegible se ignora: sigue el flujo sin él
              }
            }
          }

          if (currentUser) {
            useAuthStore.getState().login(access_token, currentUser, new_refresh_token);
          } else {
            useAuthStore.setState({ token: access_token });
          }

          // 3. Re-procesar la petición y la cola
          instance.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
          originalRequest.headers['Authorization'] = `Bearer ${access_token}`;

          processQueue(null, access_token);
          
          return instance(originalRequest);
        } catch (err) {
          processQueue(err, null);
          
          useAuthStore.getState().logout();

          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }

          return Promise.reject(err);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

const instance = fetchClient();

export default instance;