import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { onSessionEnd } from '@/lib/on-session-end';
import { DeviceDto } from '@/services/device-service';

interface DeviceState {
    selectedDevice: DeviceDto | null;
    setSelectedDevice: (device: DeviceDto | null) => void;
}

export const useDeviceStore = create<DeviceState>()(
    persist(
        (set) => ({
            selectedDevice: null,
            setSelectedDevice: (device) => set({ selectedDevice: device }),
        }),
        {
            name: 'device-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);

onSessionEnd(() => useDeviceStore.getState().setSelectedDevice(null));

/** Selección que quedó guardada de una visita anterior. */
export const restoredSelection = useDeviceStore.getState().selectedDevice;
