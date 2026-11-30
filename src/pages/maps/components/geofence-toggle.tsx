import { useQuery } from '@tanstack/react-query'
import { MapPinned } from 'lucide-react'
import { useState } from 'react'

import { GeofenceLayer } from '@/components/map/geofence-layer'
import { Button } from '@/components/ui/button'
import { getGeofences } from '@/services/geofence-service'

const GEOFENCES_STALE_MS = 5 * 60_000

/** Muestra u oculta las geocercas del tenant sobre el mapa en vivo. */
export function GeofenceToggle() {
    const [visible, setVisible] = useState(false)
    const { data } = useQuery({
        queryKey: ['geofences', 'active'],
        queryFn: () => getGeofences(false),
        enabled: visible,
        staleTime: GEOFENCES_STALE_MS,
    })

    return (
        <>
            {visible && <GeofenceLayer geofences={data?.data ?? []} />}
            <Button
                variant={visible ? 'default' : 'secondary'}
                size="sm"
                className="absolute right-4 top-4 z-[1000] gap-2 shadow-lg"
                aria-pressed={visible}
                onClick={() => setVisible((current) => !current)}
            >
                <MapPinned />
                Geocercas
            </Button>
        </>
    )
}
