import { Crosshair } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { countInside } from '@/lib/geofence-contains'
import { useGeofenceView } from '@/stores/geofence-view-store'
import { DEFAULT_GEOFENCE_COLOR, type Geofence } from '@/types/geofence'

interface GeofenceListProps {
    geofences: Geofence[]
    /** Con la flota a la vista se indica cuántas unidades hay dentro de cada geocerca. */
    devices?: { latitude: number; longitude: number }[]
}

/** Casillas de geocercas como capas: se dibujan solo las elegidas. Es la misma lista en el mapa y en el menú. */
export function GeofenceList({ geofences, devices }: GeofenceListProps) {
    const selected = useGeofenceView((state) => state.selected)
    const toggle = useGeofenceView((state) => state.toggle)
    const setAll = useGeofenceView((state) => state.setAll)
    const requestFocus = useGeofenceView((state) => state.requestFocus)

    if (geofences.length === 0) {
        return <p className='p-2 text-sm text-muted-foreground'>Todavía no hay geocercas activas.</p>
    }

    const allChecked = geofences.every((geofence) => selected.has(geofence.id))

    return (
        <div className='flex flex-col'>
            <label className='flex cursor-pointer items-center gap-2 border-b px-2 pb-2 text-sm font-medium'>
                <Checkbox checked={allChecked} onCheckedChange={() => setAll(allChecked ? [] : geofences.map((geofence) => geofence.id))} />
                Todas ({geofences.length})
            </label>
            <ul className='mt-1 max-h-72 overflow-y-auto'>
                {geofences.map((geofence) => (
                    <li key={geofence.id} className='flex items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-muted'>
                        <label className='flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm'>
                            <Checkbox checked={selected.has(geofence.id)} onCheckedChange={() => toggle(geofence.id)} />
                            <span
                                className='size-2.5 shrink-0 rounded-full'
                                style={{ backgroundColor: geofence.color ?? DEFAULT_GEOFENCE_COLOR }}
                                aria-hidden
                            />
                            <span className='min-w-0'>
                                <span className='block truncate'>{geofence.name}</span>
                                {devices && (
                                    <span className='block text-xs text-muted-foreground'>{countInside(geofence, devices)} dentro</span>
                                )}
                            </span>
                        </label>
                        <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='size-7 shrink-0'
                            aria-label={`Ir a ${geofence.name}`}
                            onClick={() => requestFocus(geofence.id)}
                        >
                            <Crosshair />
                        </Button>
                    </li>
                ))}
            </ul>
        </div>
    )
}
