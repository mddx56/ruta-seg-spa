import type { TypeVehicle } from '@/types/schemas'
import type { Vehicle } from '@/types/vehicles'

/** Placa → tipo de vehículo con su presentación (icono, código y color) tomada del catálogo. */
export function buildTypeByPlate(vehicles: Vehicle[], catalog: TypeVehicle[]): Map<string, TypeVehicle> {
    const catalogById = new Map(catalog.map((type) => [type.id, type]))
    const byPlate = new Map<string, TypeVehicle>()
    vehicles.forEach((vehicle) => {
        const type = vehicle.model?.vehicle_type
        if (!type) return
        byPlate.set(vehicle.placa, catalogById.get(type.id) ?? { id: type.id, name: type.name, color: '' })
    })
    return byPlate
}
