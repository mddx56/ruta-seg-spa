import { useQuery } from '@tanstack/react-query'

import { useUnreadCount } from '@/hooks/use-notification-center'
import { getAlarmEvents } from '@/services/alarm-event-service'
import type { AlarmEvent } from '@/types/alarm-events'

export const PENDING_ALERTS_KEY = ['alarm-events', 'pending'] as const

const PENDING_FETCH_SIZE = 100

/** El contador de no leídas ya se renueva con el WebSocket: al cambiar, se vuelven a pedir los pendientes. */
export function usePendingAlerts(enabled = true) {
    const { data: unread } = useUnreadCount()

    return useQuery({
        queryKey: [...PENDING_ALERTS_KEY, unread ?? null],
        queryFn: () => getAlarmEvents({ resolved: false, per_page: PENDING_FETCH_SIZE }),
        select: (response): AlarmEvent[] =>
            [...(response.data?.items ?? [])].sort((a, b) => b.occurred_at.localeCompare(a.occurred_at)),
        placeholderData: (previous) => previous,
        enabled,
    })
}
