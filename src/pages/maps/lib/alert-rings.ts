import { ALARM_LEVELS, levelOf, type AlarmLevel } from '@/lib/alarm-level'
import { hasValidPosition } from '@/lib/device-category'
import type { AlarmEvent } from '@/types/alarm-events'
import type { CategorizedDevice } from '@/types/categorized-device'

function worstLevelByImei(events: AlarmEvent[]): Map<string, AlarmLevel> {
    const worst = new Map<string, AlarmLevel>()
    events.forEach((event) => {
        const current = worst.get(event.imei)
        const level = levelOf(event)
        if (!current || ALARM_LEVELS.indexOf(level) < ALARM_LEVELS.indexOf(current)) worst.set(event.imei, level)
    })
    return worst
}

export function toRingCollection(events: AlarmEvent[], devices: CategorizedDevice[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
    const worst = worstLevelByImei(events)
    return {
        type: 'FeatureCollection',
        features: devices
            .filter((device) => worst.has(device.imei) && hasValidPosition(device))
            .map((device) => ({
                type: 'Feature',
                properties: { imei: device.imei, level: worst.get(device.imei) },
                geometry: { type: 'Point', coordinates: [device.longitude, device.latitude] },
            })),
    }
}
