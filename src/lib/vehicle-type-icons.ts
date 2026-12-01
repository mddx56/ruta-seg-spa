import {
    Ambulance,
    Bike,
    Bus,
    BusFront,
    Car,
    CarFront,
    CarTaxiFront,
    Caravan,
    Construction,
    Forklift,
    Motorbike,
    Tractor,
    Truck,
    type LucideIcon,
} from 'lucide-react'

export interface VehicleTypeIconOption {
    label: string
    icon: LucideIcon
}

/** Los nombres que la API guarda en `icon_web`; cada uno se traduce aquí a su icono. */
export const VEHICLE_TYPE_ICONS: Record<string, VehicleTypeIconOption> = {
    car: { label: 'Automóvil', icon: Car },
    'car-front': { label: 'Automóvil (frente)', icon: CarFront },
    taxi: { label: 'Taxi', icon: CarTaxiFront },
    bus: { label: 'Bus', icon: Bus },
    'bus-front': { label: 'Bus (frente)', icon: BusFront },
    truck: { label: 'Camión', icon: Truck },
    motorbike: { label: 'Moto', icon: Motorbike },
    bike: { label: 'Bicicleta', icon: Bike },
    tractor: { label: 'Tractor', icon: Tractor },
    ambulance: { label: 'Ambulancia', icon: Ambulance },
    forklift: { label: 'Montacargas', icon: Forklift },
    caravan: { label: 'Remolque', icon: Caravan },
    construction: { label: 'Maquinaria', icon: Construction },
}

/** Icono según el código del tipo cuando el admin no eligió uno. */
const ICON_BY_CODE: Record<string, string> = {
    BUS: 'bus',
    MOTO: 'motorbike',
    AUTO: 'car',
    CAMION: 'truck',
}

export const DEFAULT_VEHICLE_TYPE_ICON = 'car'
export const DEFAULT_VEHICLE_TYPE_COLOR = '#6B7280'
export const VEHICLE_TYPE_ICON_NAMES = Object.keys(VEHICLE_TYPE_ICONS)

export function resolveVehicleTypeIcon(name?: string | null, code?: string | null): LucideIcon {
    const byName = name ? VEHICLE_TYPE_ICONS[name] : undefined
    if (byName) return byName.icon
    const byCode = code ? VEHICLE_TYPE_ICONS[ICON_BY_CODE[code.toUpperCase()]] : undefined
    return (byCode ?? VEHICLE_TYPE_ICONS[DEFAULT_VEHICLE_TYPE_ICON]).icon
}
