import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { getGeofences } from '@/services/geofence-service'

const GEOFENCES_STALE_MS = 5 * 60_000

/** Geocercas activas con forma dibujable; una sola consulta para el mapa y el menú. */
export function useActiveGeofences() {
    const { data } = useQuery({
        queryKey: ['geofences', 'active'],
        queryFn: () => getGeofences(false),
        staleTime: GEOFENCES_STALE_MS,
    })
    return useMemo(() => (data?.data ?? []).filter((geofence) => !!geofence.geometry), [data])
}
