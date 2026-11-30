import type { ComponentType } from 'react'

import { VehicleSidebarPanel } from '@/components/common/vehicle-sidebar-panel'

export interface SidebarPanelProps {
    collapsed: boolean
}

const PANELS: { prefix: string; Panel: ComponentType<SidebarPanelProps> }[] = [{ prefix: '/maps', Panel: VehicleSidebarPanel }]

export function findSidebarPanel(pathname: string): ComponentType<SidebarPanelProps> | null {
    const match = PANELS.find(({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`))
    return match?.Panel ?? null
}
