import { create } from 'zustand';
import type { CategorizedDevice } from '@/types/categorized-device';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function parseTime(t?: string): number {
  const ms = t ? Date.parse(t) : NaN;
  return Number.isNaN(ms) ? 0 : ms;
}

function rebuildCategories(map: Record<string, CategorizedDevice>) {
  const all = Object.values(map);
  return {
    all,
    live: all.filter((d) => d.category === 'live'),
    idling: all.filter((d) => d.category === 'idling'),
    parked: all.filter((d) => d.category === 'parked'),
    offline: all.filter((d) => d.category === 'offline'),
  };
}

// ──────────────────────────────────────────────
// Store State
// ──────────────────────────────────────────────

interface RealtimeState {
  // Mapa IMEI → device (búsqueda O(1))
  devicesMap: Record<string, CategorizedDevice>;

  // Listas derivadas por categoría (readonly, se recalculan al actualizar)
  all: CategorizedDevice[];
  live: CategorizedDevice[];
  idling: CategorizedDevice[];
  parked: CategorizedDevice[];
  offline: CategorizedDevice[];

  // Estado de carga
  isLoading: boolean;
  error: string | null;

  // Acciones
  setInitialDevices: (devices: CategorizedDevice[]) => void;
  updateDeviceFromSocket: (update: {
    imei: string;
    latitude: number;
    longitude: number;
    speed: number;
    course: number;
    device_time: string;
    battery?: number;
    ignition?: boolean;
    category: CategorizedDevice['category'];
  }) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useRealtimeStore = create<RealtimeState>((set) => ({
  devicesMap: {},
  all: [],
  live: [],
  idling: [],
  parked: [],
  offline: [],
  isLoading: false,
  error: null,

  // ── 1. Carga inicial desde /api/devices/categories ────────────────
  // Fusiona con lo ya presente: conserva la posición del socket si es más nueva que el snapshot REST.
  setInitialDevices: (devices) =>
    set((state) => {
      const map: Record<string, CategorizedDevice> = {};
      devices.forEach((d) => {
        const live = state.devicesMap[d.imei];
        map[d.imei] =
          live && parseTime(live.device_time) > parseTime(d.device_time) ? live : d;
      });
      return { devicesMap: map, ...rebuildCategories(map) };
    }),

  // ── 2. Actualización en tiempo real desde WebSocket ───────────────
  updateDeviceFromSocket: (update) =>
    set((state) => {
      const current = state.devicesMap[update.imei];

      // Mensaje fuera de orden (backlog de reconexión, jitter de red): ignorar.
      if (current && parseTime(update.device_time) < parseTime(current.device_time)) {
        return state;
      }

      // Device aún no visto en el snapshot REST: no descartar el dato en tiempo real.
      const updated: CategorizedDevice = current
        ? { ...current, ...update }
        : {
            placa: '',
            make: '',
            model: '',
            color: '',
            ...update,
            battery: update.battery ?? 0,
          };

      const newMap = { ...state.devicesMap, [update.imei]: updated };
      return { devicesMap: newMap, ...rebuildCategories(newMap) };
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
