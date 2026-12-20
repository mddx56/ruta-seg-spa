import { AlertTriangle, Info, OctagonAlert, type LucideIcon } from 'lucide-react'

import type { AlarmEvent } from '@/types/alarm-events'

export type AlarmLevel = 'critical' | 'warning' | 'info'

export const ALARM_LEVELS: readonly AlarmLevel[] = ['critical', 'warning', 'info']

export const LEVEL_LABELS: Record<AlarmLevel, string> = {
    critical: 'Crítica',
    warning: 'Advertencia',
    info: 'Informativa',
}

export const LEVEL_PLURAL_LABELS: Record<AlarmLevel, string> = {
    critical: 'Críticas',
    warning: 'Advertencias',
    info: 'Informativas',
}

export const LEVEL_ICONS: Record<AlarmLevel, LucideIcon> = {
    critical: OctagonAlert,
    warning: AlertTriangle,
    info: Info,
}

export const LEVEL_TONE: Record<AlarmLevel, string> = {
    info: 'text-blue-600 dark:text-blue-400',
    warning: 'text-amber-600 dark:text-amber-400',
    critical: 'text-red-600 dark:text-red-400',
}

export const LEVEL_COLORS: Record<AlarmLevel, string> = {
    critical: '#dc2626',
    warning: '#d97706',
    info: '#2563eb',
}

export function levelOf(event: Pick<AlarmEvent, 'level'>): AlarmLevel {
    return event.level === 'critical' || event.level === 'warning' ? event.level : 'info'
}

export function countByLevel(events: Pick<AlarmEvent, 'level'>[]): Record<AlarmLevel, number> {
    const counts: Record<AlarmLevel, number> = { critical: 0, warning: 0, info: 0 }
    events.forEach((event) => {
        counts[levelOf(event)] += 1
    })
    return counts
}
