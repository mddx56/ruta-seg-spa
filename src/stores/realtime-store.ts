import { create } from 'zustand';
import { mergeDevice } from '@/lib/device-merge';
import { onSessionEnd } from '@/lib/on-session-end';
import type { CategorizedDevice, DeviceSocketEvent } from '@/types/categorized-device';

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
  applySocketUpdates: (updates: DeviceSocketEvent['data'][]) => void;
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
        // Los datos del vehículo solo vienen en la consulta, aunque gane el evento en vivo.
        const { placa, make, model, color } = d;
        map[d.imei] = { ...mergeDevice(state.devicesMap[d.imei], d), placa, make, model, color };
      });
      return { devicesMap: map, ...rebuildCategories(map) };
    }),

  applySocketUpdates: (updates) =>
    set((state) => {
      const map = { ...state.devicesMap };
      let changed = false;

      updates.forEach((update) => {
        const current = map[update.imei];
        // Una API sin last_seen solo permite usar la hora de la ubicación.
        const incoming: CategorizedDevice = {
          ...(current ?? { placa: '', make: '', model: '', color: '' }),
          ...update,
          computed_at: update.computed_at,
          last_seen: update.last_seen ?? update.server_time ?? current?.last_seen,
          battery: update.battery ?? current?.battery ?? 0,
        };
        const merged = mergeDevice(current, incoming);
        changed ||= merged !== current;
        map[update.imei] = merged;
      });

      return changed ? { devicesMap: map, ...rebuildCategories(map) } : state;
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));

onSessionEnd(() => useRealtimeStore.getState().setInitialDevices([]));
