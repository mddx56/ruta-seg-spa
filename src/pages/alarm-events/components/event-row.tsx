import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Car, CheckCheck, MapPin } from 'lucide-react'

import { locationMenuItems } from '@/components/common/location-actions'
import type { RowMenuItem } from '@/components/data-view/row-menu'
import { Badge } from '@/components/ui/badge'
import { LEVEL_TONE, levelOf } from '@/lib/alarm-level'
import type { AlarmEvent } from '@/types/alarm-events'

export interface EventActions {
    onLocate: (event: AlarmEvent) => void
    onResolve: (event: AlarmEvent) => void
    onShowVehicle?: (event: AlarmEvent) => void
}

export function eventMenuItems(event: AlarmEvent, actions: EventActions): RowMenuItem[] {
    return [
        { label: 'Ver en el mapa', icon: MapPin, onSelect: () => actions.onLocate(event) },
        { label: 'Ver vehículo en vivo', icon: Car, onSelect: () => actions.onShowVehicle?.(event), hidden: !actions.onShowVehicle },
        { label: 'Marcar como resuelto', icon: CheckCheck, onSelect: () => actions.onResolve(event), hidden: event.is_resolved },
        ...locationMenuItems({ latitude: event.latitude, longitude: event.longitude }, event.placa || event.imei),
    ]
}

export function formatEventTime(value: string): string {
    return format(new Date(value), "d MMM yyyy, HH:mm", { locale: es })
}

export function describeEvent(event: AlarmEvent): string {
    const data = event.data ?? {}
    switch (event.type_code) {
        case 'SPEED_EXCEEDED':
            return `${data.speed ?? Math.round(event.speed)} km/h (límite ${data.limit ?? '—'})`
        case 'GEOFENCE_ENTER':
            return `Entró a ${data.geofence ?? 'la geocerca'}`
        case 'GEOFENCE_EXIT':
            return `Salió de ${data.geofence ?? 'la geocerca'}`
        case 'OUT_OF_SCHEDULE':
            return `En movimiento fuera de ${data.window ?? 'su horario'}`
        default:
            return event.type_name
    }
}

export function EventTypeBadge({ event }: { event: AlarmEvent }) {
    return (
        <Badge variant="outline" className={LEVEL_TONE[levelOf(event)]}>
            {event.type_name}
        </Badge>
    )
}

export function EventStatusBadge({ event }: { event: AlarmEvent }) {
    return <Badge variant={event.is_resolved ? 'secondary' : 'outline'}>{event.is_resolved ? 'Resuelto' : 'Pendiente'}</Badge>
}
