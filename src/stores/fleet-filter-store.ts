import { create } from 'zustand';
import type { DeviceTab } from '@/lib/device-category';

interface FleetFilterState {
  tab: DeviceTab;
  setTab: (tab: DeviceTab) => void;
}

export const useFleetFilterStore = create<FleetFilterState>((set) => ({
  tab: 'all',
  setTab: (tab) => set({ tab }),
}));
