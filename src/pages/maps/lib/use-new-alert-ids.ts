import { useRef } from 'react'

import { usePreferences } from '@/stores/preferences-store'
import type { AlarmEvent } from '@/types/alarm-events'

/** Ids de las alertas que no estaban cuando se abrió el monitoreo; vacío si la persona lo desactivó. */
export function useNewAlertIds(events: AlarmEvent[] | undefined): Set<string> {
    const highlight = usePreferences((state) => state.highlightNewAlerts)
    const baseline = useRef<Set<string> | null>(null)

    if (!events) return new Set()
    if (baseline.current === null) baseline.current = new Set(events.map((event) => event.id))
    if (!highlight) return new Set()
    return new Set(events.filter((event) => !baseline.current?.has(event.id)).map((event) => event.id))
}
