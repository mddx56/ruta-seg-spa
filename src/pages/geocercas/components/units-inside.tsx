import { Car } from 'lucide-react'
import { useMemo } from 'react'

import { useRealtimeDevices } from '@/hooks/use-realtime-devices'
import { countInside } from '@/lib/geofence-contains'
import { useRealtimeStore } from '@/stores/realtime-store'
import type { Geofence } from '@/types/geofence'

/** Mantiene viva la flota para poder contar cuántas unidades hay dentro de cada geocerca. */
export function LiveFleetSync() {
    useRealtimeDevices()
    return null
}

export function UnitsInside({ geofence }: { geofence: Geofence }) {
    const devices = useRealtimeStore((state) => state.all)
    const count = useMemo(() => countInside(geofence, devices), [geofence, devices])

    return (
        <span className="inline-flex items-center gap-1.5 text-sm">
            <Car className="size-3.5 text-muted-foreground" aria-hidden />
            {count} {count === 1 ? 'unidad dentro' : 'unidades dentro'}
        </span>
    )
}
