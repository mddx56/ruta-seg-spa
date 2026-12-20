import { format } from 'date-fns'

import { toCsv } from '@/lib/csv'
import type { StopData, TimelineEvent, TripData } from '@/types/route-history'

const HEADERS = ['Tipo', 'Inicio', 'Fin', 'Duración', 'Distancia (km)', 'Vel. máx. (km/h)', 'Origen', 'Destino / lugar']
const TYPE_LABELS = { trip: 'Viaje', stop: 'Parada', gap: 'Sin datos' } as const

const timeOf = (value: string) => format(new Date(value), 'yyyy-MM-dd HH:mm')

export function tripsToCsv(events: TimelineEvent[]): string {
    const rows = events.map((event) => {
        const common = [TYPE_LABELS[event.type], timeOf(event.start_time), timeOf(event.end_time), event.duration]
        if (event.type === 'trip') {
            const trip = event.data as TripData
            return [...common, Number(trip.distance_km.toFixed(2)), trip.max_speed, trip.start_address, trip.end_address]
        }
        if (event.type === 'stop') return [...common, '', '', '', (event.data as StopData).address]
        return [...common, '', '', '', '']
    })
    return toCsv(HEADERS, rows)
}
