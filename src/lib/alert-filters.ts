import { levelOf } from '@/lib/alarm-level'
import type { AlarmEvent } from '@/types/alarm-events'

export function withoutHiddenTypes<T extends Pick<AlarmEvent, 'type_code'>>(events: T[], hiddenTypes: string[]): T[] {
    if (hiddenTypes.length === 0) return events
    return events.filter((event) => !hiddenTypes.includes(event.type_code))
}

export function countByType(events: Pick<AlarmEvent, 'type_code'>[]): Record<string, number> {
    const counts: Record<string, number> = {}
    events.forEach((event) => {
        counts[event.type_code] = (counts[event.type_code] ?? 0) + 1
    })
    return counts
}

/** Vehículos con al menos una alerta pendiente que no es solo informativa. */
export function alertedImeis(events: Pick<AlarmEvent, 'imei' | 'level'>[]): Set<string> {
    return new Set(events.filter((event) => levelOf(event) !== 'info').map((event) => event.imei))
}
