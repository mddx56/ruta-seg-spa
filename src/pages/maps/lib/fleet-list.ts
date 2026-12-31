import { tabIncludes, type DeviceTab } from '@/lib/device-category'
import { lastSeenDate } from '@/lib/last-seen'
import type { CategorizedDevice } from '@/types/categorized-device'

export const FLEET_SORT_LABELS = {
    alerts: 'Alertas primero',
    offline: 'Sin conexión primero',
    recent: 'Última señal',
    plate: 'Placa',
} as const

export type FleetSort = keyof typeof FLEET_SORT_LABELS

export interface FleetFilter {
    tab: DeviceTab
    query: string
    /** null = sin filtrar; si no, solo los IMEI incluidos. */
    alerted: Set<string> | null
    only: Set<string> | null
}

export function matchesQuery(device: CategorizedDevice, query: string): boolean {
    const needle = query.trim().toLowerCase()
    if (!needle) return true
    return [device.placa, device.imei, device.make, device.model, device.color].some((value) =>
        value?.toLowerCase().includes(needle),
    )
}

export function filterFleet(devices: CategorizedDevice[], { tab, query, alerted, only }: FleetFilter): CategorizedDevice[] {
    return devices.filter(
        (device) =>
            tabIncludes(tab, device.category) &&
            (!alerted || alerted.has(device.imei)) &&
            (!only || only.has(device.imei)) &&
            matchesQuery(device, query),
    )
}

const byPlate = (a: CategorizedDevice, b: CategorizedDevice) => (a.placa || a.imei).localeCompare(b.placa || b.imei)
const lastSeenMs = (device: CategorizedDevice) => lastSeenDate(device).getTime() || 0

export function sortFleet(devices: CategorizedDevice[], sort: FleetSort, alerted: Set<string>): CategorizedDevice[] {
    const rank: Record<FleetSort, (a: CategorizedDevice, b: CategorizedDevice) => number> = {
        alerts: (a, b) => Number(alerted.has(b.imei)) - Number(alerted.has(a.imei)),
        offline: (a, b) => Number(b.category === 'offline') - Number(a.category === 'offline'),
        recent: (a, b) => lastSeenMs(b) - lastSeenMs(a),
        plate: () => 0,
    }
    return [...devices].sort((a, b) => rank[sort](a, b) || byPlate(a, b))
}
