import { create } from 'zustand';
import type { CategorizedDevice } from '@/types/categorized-device';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function resolveCategory(speed: number, ignition?: boolean): CategorizedDevice['category'] {
  if (speed > 5) return 'live';
  if (ignition === true) return 'idling';
  return 'parked';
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

  // Device seleccionado (null = todos)
  selectedImei: string | null;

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
  selectDevice: (imei: string | null) => void;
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
  selectedImei: null,
  isLoading: false,
  error: null,

  // ── 1. Carga inicial desde /api/devices/categories ────────────────
  setInitialDevices: (devices) =>
    set(() => {
      const map: Record<string, CategorizedDevice> = {};
      devices.forEach((d) => {
        map[d.imei] = d;
      });
      return { devicesMap: map, ...rebuildCategories(map) };
    }),

  // ── 2. Actualización en tiempo real desde WebSocket ───────────────
  updateDeviceFromSocket: (update) =>
    set((state) => {
      const current = state.devicesMap[update.imei];
      if (!current) return state; // device desconocido, ignorar

      const category =
        update.category ?? resolveCategory(update.speed, update.ignition);

      const updated: CategorizedDevice = {
        ...current,
        ...update,
        category,
      };

      const newMap = { ...state.devicesMap, [update.imei]: updated };
      return { devicesMap: newMap, ...rebuildCategories(newMap) };
    }),

  // ── 3. Selección de dispositivo ───────────────────────────────────
  selectDevice: (imei) => set({ selectedImei: imei }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
