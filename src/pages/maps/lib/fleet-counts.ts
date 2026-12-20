import { DEVICE_TAB_VALUES, tabIncludes, type DeviceTabValue } from '@/lib/device-category'
import type { CategorizedDevice } from '@/types/categorized-device'

export function countByTab(devices: CategorizedDevice[]): Record<DeviceTabValue, number> {
    const counts = {} as Record<DeviceTabValue, number>
    for (const tab of DEVICE_TAB_VALUES) {
        counts[tab] = devices.filter((device) => tabIncludes(tab, device.category)).length
    }
    return counts
}
