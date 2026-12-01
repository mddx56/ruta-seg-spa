import { DEFAULT_VEHICLE_TYPE_COLOR, resolveVehicleTypeIcon } from '@/lib/vehicle-type-icons'
import { cn } from '@/lib/utils'

interface VehicleTypeIconProps {
    /** Nombre del icono guardado en el tipo (`icon_web`). */
    name?: string | null
    code?: string | null
    color?: string | null
    className?: string
}

/** Icono de un tipo de vehículo sobre una pastilla con su color; el mismo en listas, detalle y formularios. */
export function VehicleTypeIcon({ name, code, color, className }: VehicleTypeIconProps) {
    const Icon = resolveVehicleTypeIcon(name, code)
    return (
        <span
            className={cn('inline-flex size-8 shrink-0 items-center justify-center rounded-md text-white', className)}
            style={{ backgroundColor: color || DEFAULT_VEHICLE_TYPE_COLOR }}
        >
            <Icon className="size-[60%]" />
        </span>
    )
}
