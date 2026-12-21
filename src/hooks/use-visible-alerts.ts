import { useMemo } from 'react'

import { withoutHiddenTypes } from '@/lib/alert-filters'
import { usePreferences } from '@/stores/preferences-store'
import type { AlarmEvent } from '@/types/alarm-events'

/** Las alertas que el cliente final eligió ver; los contadores y KPIs siguen usando todas. */
export function useVisibleAlerts(events: AlarmEvent[] | undefined): AlarmEvent[] {
    const hiddenTypes = usePreferences((state) => state.hiddenAlarmTypes)
    return useMemo(() => withoutHiddenTypes(events ?? [], hiddenTypes), [events, hiddenTypes])
}
