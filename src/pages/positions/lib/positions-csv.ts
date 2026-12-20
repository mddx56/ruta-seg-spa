import { toCsv } from '@/lib/csv'
import type { NumberedPosition } from '@/types/positions'
import { formatTime } from './format'

const HEADERS = ['#', 'Hora dispositivo', 'Hora servidor', 'Velocidad (km/h)', 'Batería (%)', 'Ignición', 'Satélites', 'Latitud', 'Longitud']

export function positionsToCsv(positions: NumberedPosition[]): string {
    return toCsv(
        HEADERS,
        positions.map((position) => [
            position.order,
            formatTime(position.device_time),
            formatTime(position.server_time),
            position.speed,
            position.battery,
            position.ignition ? 'Encendida' : 'Apagada',
            position.satellites,
            position.latitude,
            position.longitude,
        ]),
    )
}
