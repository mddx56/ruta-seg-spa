import { create } from 'zustand';
import type { DeviceTab } from '@/lib/device-category';

interface FleetFilterState {
  tab: DeviceTab;
  setTab: (tab: DeviceTab) => void;
  /** Solo vehículos con alertas pendientes (vista del cliente final). */
  alertedOnly: boolean;
  setAlertedOnly: (alertedOnly: boolean) => void;
}

export const useFleetFilterStore = create<FleetFilterState>((set) => ({
  tab: 'all',
  setTab: (tab) => set({ tab }),
  alertedOnly: false,
  setAlertedOnly: (alertedOnly) => set({ alertedOnly }),
}));
