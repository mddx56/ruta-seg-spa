import { useQuery } from '@tanstack/react-query'
import { Crosshair, MapPinned } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { useMapInstance } from '@/components/map/base-map'
import { fitToGeofence, GeofenceLayer } from '@/components/map/geofence-layer'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { getGeofences } from '@/services/geofence-service'
import { DEFAULT_GEOFENCE_COLOR, type Geofence } from '@/types/geofence'

const GEOFENCES_STALE_MS = 5 * 60_000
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

/** Selección de geocercas visibles que se recuerda entre visitas; los ids que ya no existen se ignoran al dibujar. */
function useVisibleGeofences() {
    const [selected, setSelected] = useState(readSelection)

    const update = useCallback((change: (current: Set<string>) => Set<string>) => {
        setSelected((current) => {
            const next = change(current)
            saveSelection(next)
            return next
        })
    }, [])

    return { selected, update }
}

interface GeofenceRowProps {
    geofence: Geofence
    checked: boolean
    onToggle: () => void
    onFocus: () => void
}

function GeofenceRow({ geofence, checked, onToggle, onFocus }: GeofenceRowProps) {
    return (
        <li className="flex items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-muted">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm">
                <Checkbox checked={checked} onCheckedChange={onToggle} />
                <span className="size-3 shrink-0 rounded-sm border" style={{ backgroundColor: geofence.color ?? DEFAULT_GEOFENCE_COLOR }} />
                <span className="truncate">{geofence.name}</span>
            </label>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-6 shrink-0"
                aria-label={`Ir a ${geofence.name}`}
                onClick={onFocus}
            >
                <Crosshair className="size-3.5" />
            </Button>
        </li>
    )
}

interface GeofenceToggleProps {
    /** Geocerca que se muestra y se enfoca al abrir el monitoreo. */
    focusId?: string | null
}

/** Lista de geocercas con casillas, como las capas de un GIS: se dibujan solo las elegidas. */
export function GeofenceToggle({ focusId }: GeofenceToggleProps) {
    const map = useMapInstance()
    const { selected, update } = useVisibleGeofences()
    const { data } = useQuery({
        queryKey: ['geofences', 'active'],
        queryFn: () => getGeofences(false),
        staleTime: GEOFENCES_STALE_MS,
    })

    const geofences = useMemo(() => (data?.data ?? []).filter((geofence) => !!geofence.geometry), [data])
    const shown = useMemo(() => geofences.filter((geofence) => selected.has(geofence.id)), [geofences, selected])
    const allChecked = geofences.length > 0 && shown.length === geofences.length

    const toggleOne = (id: string) =>
        update((current) => {
            const next = new Set(current)
            if (!next.delete(id)) next.add(id)
            return next
        })

    useEffect(() => {
        const target = geofences.find((geofence) => geofence.id === focusId)
        if (!map || !target) return
        update((current) => new Set(current).add(target.id))
        fitToGeofence(map, target)
    }, [map, geofences, focusId, update])

    const toggleAll = () => update(() => (allChecked ? new Set() : new Set(geofences.map((geofence) => geofence.id))))

    return (
        <>
            <GeofenceLayer geofences={shown} />
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant={shown.length > 0 ? 'default' : 'secondary'}
                        size="sm"
                        className="absolute right-4 top-4 z-[1000] gap-2 shadow-lg"
                    >
                        <MapPinned />
                        Geocercas
                        {shown.length > 0 && <span className="rounded-full bg-background/25 px-1.5 text-xs">{shown.length}</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="z-[1001] w-72 p-2">
                    {geofences.length === 0 ? (
                        <p className="p-2 text-sm text-muted-foreground">Todavía no hay geocercas activas.</p>
                    ) : (
                        <>
                            <label className="flex cursor-pointer items-center gap-2 border-b px-2 pb-2 text-sm font-medium">
                                <Checkbox checked={allChecked} onCheckedChange={toggleAll} />
                                Todas ({geofences.length})
                            </label>
                            <ul className="mt-1 max-h-72 overflow-y-auto">
                                {geofences.map((geofence) => (
                                    <GeofenceRow
                                        key={geofence.id}
                                        geofence={geofence}
                                        checked={selected.has(geofence.id)}
                                        onToggle={() => toggleOne(geofence.id)}
                                        onFocus={() => {
                                            if (!selected.has(geofence.id)) toggleOne(geofence.id)
                                            if (map) fitToGeofence(map, geofence)
                                        }}
                                    />
                                ))}
                            </ul>
                        </>
                    )}
                </PopoverContent>
            </Popover>
        </>
    )
}
