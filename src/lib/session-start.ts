import { useAuthStore } from '@/stores/auth-store';
import { useRealtimeStore } from '@/stores/realtime-store';
import type { LoginResponse } from '@/types/auth';

/** Abre la sesión con lo que trae el login: tokens, permisos y los vehículos para que el mapa pinte de inmediato. */
export function startSession(data: LoginResponse['data']) {
  useAuthStore.getState().login(data.access_token, data.user, data.refresh_token, data.access ?? null);
  if (data.vehicles?.length) useRealtimeStore.getState().setInitialDevices(data.vehicles);
}
