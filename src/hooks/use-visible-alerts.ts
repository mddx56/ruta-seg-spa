import { useMemo } from 'react'

import { useDisabledTypeCodes } from '@/hooks/use-notification-center'
import { withoutHiddenTypes } from '@/lib/alert-filters'
import type { AlarmEvent } from '@/types/alarm-events'

/** Las alertas que el cliente final tiene encendidas; los contadores y KPIs siguen usando todas. */
export function useVisibleAlerts(events: AlarmEvent[] | undefined): AlarmEvent[] {
    const hiddenTypes = useDisabledTypeCodes()
    return useMemo(() => withoutHiddenTypes(events ?? [], hiddenTypes), [events, hiddenTypes])
}
