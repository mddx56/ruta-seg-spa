import { useQuery } from '@tanstack/react-query'

import { getVehicleTypes } from '@/services/vehicletype-service'

export const VEHICLE_TYPES_QUERY_KEY = ['vehicleTypes'] as const
const VEHICLE_TYPES_STALE_MS = 60 * 60_000

/** Catálogo de tipos de vehículo: casi no cambia, así que se reutiliza una hora; guardar un tipo lo invalida. */
export function useVehicleTypes() {
    return useQuery({
        queryKey: VEHICLE_TYPES_QUERY_KEY,
        queryFn: getVehicleTypes,
        staleTime: VEHICLE_TYPES_STALE_MS,
    })
}
