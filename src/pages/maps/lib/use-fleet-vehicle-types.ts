import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { useVehicleTypes } from '@/hooks/use-vehicle-types'
import { getMyVehicles } from '@/services/vehicle-service'
import { usePreferences } from '@/stores/preferences-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import type { TypeVehicle } from '@/types/schemas'
import { buildTypeByPlate } from './vehicle-type-by-plate'

export interface FleetVehicleType extends TypeVehicle {
    count: number
}

/** Tipo que se muestra cuando el servicio no trae el del vehículo: icono de auto y color neutro. */
export const FALLBACK_VEHICLE_TYPE: TypeVehicle = { id: '', name: 'Vehículo', color: '' }

type PlateOwner = { placa?: string | null }

/** Tipos de vehículo de la flota propia (con icono y color) y el filtro elegido, cruzando por placa con "mis vehículos". */
export function useFleetVehicleTypes(enabled: boolean) {
    const selected = usePreferences((state) => state.vehicleTypeFilter)
    const setSelected = usePreferences((state) => state.setVehicleTypeFilter)
    const { data } = useQuery({ queryKey: ['my-vehicles'], queryFn: getMyVehicles, enabled })
    const { data: catalog } = useVehicleTypes()

    const { types, typeByPlate } = useMemo(() => {
        const byPlate = buildTypeByPlate(data?.data ?? [], catalog?.data ?? [])
        const counts = new Map<string, FleetVehicleType>()
        byPlate.forEach((type) => {
            const entry = counts.get(type.id) ?? { ...type, count: 0 }
            entry.count += 1
            counts.set(type.id, entry)
        })
        return { types: [...counts.values()], typeByPlate: byPlate }
    }, [data, catalog])

    const active = types.some((type) => type.id === selected) ? selected : null

    const typeOf = useMemo(() => (owner: PlateOwner): TypeVehicle => (owner.placa && typeByPlate.get(owner.placa)) || FALLBACK_VEHICLE_TYPE, [typeByPlate])

    const matches = useMemo(
        () => (device: Pick<CategorizedDevice, 'placa'>) => !active || typeOf(device)?.id === active,
        [active, typeOf],
    )

    return { types, selected: active, setSelected, matches, typeOf }
}
