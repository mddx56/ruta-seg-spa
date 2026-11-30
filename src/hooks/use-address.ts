import { keepPreviousData, useQuery } from '@tanstack/react-query'

import type { GeoPoint } from '@/lib/google-maps'
import { reverseGeocode } from '@/services/maps-service'

const COORDINATE_DECIMALS = 4
const ADDRESS_STALE_MS = 24 * 60 * 60 * 1000

const roundCoordinate = (value: number) => Number(value.toFixed(COORDINATE_DECIMALS))

/** Dirección legible de un punto. Se agrupa a ~11 m para no repetir consultas mientras el vehículo está quieto. */
export function useAddress(point: GeoPoint | null) {
    const latitude = point ? roundCoordinate(point.latitude) : null
    const longitude = point ? roundCoordinate(point.longitude) : null

    return useQuery({
        queryKey: ['address', latitude, longitude],
        queryFn: () => reverseGeocode({ latitude: latitude as number, longitude: longitude as number }),
        enabled: latitude !== null && longitude !== null,
        staleTime: ADDRESS_STALE_MS,
        gcTime: ADDRESS_STALE_MS,
        retry: false,
        placeholderData: keepPreviousData,
    })
}
