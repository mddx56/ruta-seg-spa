import { create } from 'zustand'

const STORAGE_KEY = 'monitoring:visible-geofences'

function readSelection(): Set<string> {
    try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
        return new Set(Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : [])
    } catch {
        return new Set()
    }
}

function saveSelection(ids: Set<string>) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
    } catch {
        // Sin almacenamiento la elección solo dura la sesión.
    }
}

interface GeofenceViewState {
    /** Geocercas que se dibujan en el monitoreo; los ids que ya no existen se ignoran al dibujar. */
    selected: Set<string>
    /** Pedido de enfocar una geocerca en el mapa; el mapa lo atiende y lo limpia. */
    focusRequest: string | null
    toggle: (id: string) => void
    show: (id: string) => void
    setAll: (ids: string[]) => void
    requestFocus: (id: string) => void
    clearFocus: () => void
}

export const useGeofenceView = create<GeofenceViewState>((set) => {
    const commit = (change: (current: Set<string>) => Set<string>) =>
        set((state) => {
            const selected = change(state.selected)
            saveSelection(selected)
            return { selected }
        })

    return {
        selected: readSelection(),
        focusRequest: null,
        toggle: (id) =>
            commit((current) => {
                const next = new Set(current)
                if (!next.delete(id)) next.add(id)
                return next
            }),
        show: (id) => commit((current) => new Set(current).add(id)),
        setAll: (ids) => commit(() => new Set(ids)),
        requestFocus: (id) => set({ focusRequest: id }),
        clearFocus: () => set({ focusRequest: null }),
    }
})
