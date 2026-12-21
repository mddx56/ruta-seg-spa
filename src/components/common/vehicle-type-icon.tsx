import { DEFAULT_VEHICLE_TYPE_COLOR, resolveVehicleTypeIcon } from '@/lib/vehicle-type-icons'
import { cn } from '@/lib/utils'
import type { TypeVehicle } from '@/types/schemas'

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

/** Lo mismo que `VehicleTypeIcon`, partiendo del tipo completo del catálogo. */
export function VehicleTypeBadge({ type, className }: { type: TypeVehicle; className?: string }) {
    return <VehicleTypeIcon name={type.icon_web} code={type.code} color={type.color} className={className} />
}
