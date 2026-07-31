import { create } from 'zustand'
import type { MicroPositionEvent } from '@/types/micro'

interface MicroRealtimeState {
    // Mapa vehicle_id → última posición conocida (búsqueda O(1))
    positionsMap: Record<string, MicroPositionEvent>
    all: MicroPositionEvent[]
    connected: boolean
    error: string | null

    updatePosition: (update: MicroPositionEvent) => void
    setConnected: (connected: boolean) => void
    setError: (error: string | null) => void
    reset: () => void
}

export const useMicroRealtimeStore = create<MicroRealtimeState>((set) => ({
    positionsMap: {},
    all: [],
    connected: false,
    error: null,

    updatePosition: (update) =>
        set((state) => {
            const newMap = { ...state.positionsMap, [update.vehicle_id]: update }
            return { positionsMap: newMap, all: Object.values(newMap) }
        }),

    setConnected: (connected) => set({ connected }),
    setError: (error) => set({ error }),
    reset: () => set({ positionsMap: {}, all: [], connected: false, error: null }),
}))
