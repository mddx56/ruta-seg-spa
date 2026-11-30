import { CATEGORY_COLORS, CATEGORY_LABELS, type DeviceCategory } from '@/lib/device-category'
import type { CategorizedDevice } from '@/types/categorized-device'

const STALE_AFTER_MS = 24 * 60 * 60 * 1000
const LOW_BATTERY_LEVEL = 20

const SPEED_BUCKETS = [
    { label: 'Parado', min: 0, max: 0 },
    { label: '1–30', min: 1, max: 30 },
    { label: '31–60', min: 31, max: 60 },
    { label: '61–90', min: 61, max: 90 },
    { label: '+90', min: 91, max: Infinity },
] as const

export type AttentionReason = 'stale' | 'lowBattery' | 'noGps'

export const ATTENTION_LABELS: Record<AttentionReason, string> = {
    stale: 'Sin reportar +24 h',
    lowBattery: 'Batería baja',
    noGps: 'GPS sin señal',
}

export interface AttentionItem {
    device: CategorizedDevice
    reasons: AttentionReason[]
}

export interface FleetStats {
    total: number
    moving: number
    stale: number
    lowBattery: number
    noGps: number
    byCategory: { category: DeviceCategory; label: string; count: number; fill: string }[]
    bySpeed: { range: string; count: number }[]
    attention: AttentionItem[]
}

function lastSeenAt(device: CategorizedDevice): number {
    return new Date(device.last_seen ?? device.server_time ?? device.device_time).getTime()
}

export function computeFleetStats(devices: CategorizedDevice[], now: number): FleetStats {
    const categoryCount: Record<DeviceCategory, number> = { live: 0, idling: 0, parked: 0, offline: 0 }
    const speedCount = SPEED_BUCKETS.map(() => 0)
    const attention: AttentionItem[] = []
    let stale = 0
    let lowBattery = 0
    let noGps = 0

    for (const device of devices) {
        categoryCount[device.category] += 1

        if (device.category !== 'offline') {
            const bucket = SPEED_BUCKETS.findIndex((item) => device.speed >= item.min && device.speed <= item.max)
            if (bucket >= 0) speedCount[bucket] += 1
        }

        const reasons: AttentionReason[] = []
        const seenAt = lastSeenAt(device)
        if (Number.isFinite(seenAt) && now - seenAt > STALE_AFTER_MS) reasons.push('stale')
        if (device.battery > 0 && device.battery < LOW_BATTERY_LEVEL) reasons.push('lowBattery')
        if (device.gps === 'no_fix') reasons.push('noGps')

        if (reasons.includes('stale')) stale += 1
        if (reasons.includes('lowBattery')) lowBattery += 1
        if (reasons.includes('noGps')) noGps += 1
        if (reasons.length > 0) attention.push({ device, reasons })
    }

    attention.sort((a, b) => b.reasons.length - a.reasons.length)

    return {
        total: devices.length,
        moving: categoryCount.live,
        stale,
        lowBattery,
        noGps,
        byCategory: (Object.keys(categoryCount) as DeviceCategory[]).map((category) => ({
            category,
            label: CATEGORY_LABELS[category],
            count: categoryCount[category],
            fill: CATEGORY_COLORS[category],
        })),
        bySpeed: SPEED_BUCKETS.map((bucket, index) => ({ range: bucket.label, count: speedCount[index] })),
        attention,
    }
}
