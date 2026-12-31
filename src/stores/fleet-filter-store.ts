import { create } from 'zustand';
import type { DeviceTab } from '@/lib/device-category';
import { onSessionEnd } from '@/lib/on-session-end';
import type { FleetSort } from '@/pages/maps/lib/fleet-list';

interface FleetFilterState {
  tab: DeviceTab;
  setTab: (tab: DeviceTab) => void;
  /** Solo vehículos con alertas pendientes. */
  alertedOnly: boolean;
  setAlertedOnly: (alertedOnly: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
  sort: FleetSort;
  setSort: (sort: FleetSort) => void;
  /** IMEI marcados en el panel de flota. */
  checked: Set<string>;
  toggleChecked: (imei: string) => void;
  clearChecked: () => void;
  onlyChecked: boolean;
  setOnlyChecked: (onlyChecked: boolean) => void;
}

export const useFleetFilterStore = create<FleetFilterState>((set) => ({
  tab: 'all',
  setTab: (tab) => set({ tab }),
  alertedOnly: false,
  setAlertedOnly: (alertedOnly) => set({ alertedOnly }),
  query: '',
  setQuery: (query) => set({ query }),
  sort: 'alerts',
  setSort: (sort) => set({ sort }),
  checked: new Set(),
  toggleChecked: (imei) =>
    set((state) => {
      const checked = new Set(state.checked);
      if (!checked.delete(imei)) checked.add(imei);
      return { checked, onlyChecked: state.onlyChecked && checked.size > 0 };
    }),
  clearChecked: () => set({ checked: new Set(), onlyChecked: false }),
  onlyChecked: false,
  setOnlyChecked: (onlyChecked) => set({ onlyChecked }),
}));

onSessionEnd(() => useFleetFilterStore.setState(useFleetFilterStore.getInitialState()));
