import { create } from 'zustand';
import type { CategorizedDevice } from '@/types/categorized-device';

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

interface RealtimeState {
  devicesMap: Record<string, CategorizedDevice>;

  all: CategorizedDevice[];
  live: CategorizedDevice[];
  idling: CategorizedDevice[];
  parked: CategorizedDevice[];
  offline: CategorizedDevice[];

  isLoading: boolean;
  error: string | null;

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
    server_time?: string;
    online?: boolean;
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

  setInitialDevices: (devices) =>
    set((state) => {
      const map: Record<string, CategorizedDevice> = {};
      devices.forEach((d) => {
        const live = state.devicesMap[d.imei];
        map[d.imei] =
          live && parseTime(live.server_time) > parseTime(d.server_time) ? live : d;
      });
      return { devicesMap: map, ...rebuildCategories(map) };
    }),

  updateDeviceFromSocket: (update) =>
    set((state) => {
      const current = state.devicesMap[update.imei];

      if (current && parseTime(update.server_time) < parseTime(current.server_time)) {
        return state;
      }

      const updated: CategorizedDevice = current
        ? { ...current, ...update, last_seen: update.server_time ?? current.last_seen }
        : {
            placa: '',
            make: '',
            model: '',
            color: '',
            ...update,
            last_seen: update.server_time,
            battery: update.battery ?? 0,
          };

      const newMap = { ...state.devicesMap, [update.imei]: updated };
      return { devicesMap: newMap, ...rebuildCategories(newMap) };
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
