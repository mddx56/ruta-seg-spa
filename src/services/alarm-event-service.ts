import instance from './api'
import type { AlarmEventFilter, AlarmEventPage } from '@/types/alarm-events'

interface ApiResponse<T> {
    status: boolean
    message: string
    data: T
}

const DEFAULT_PER_PAGE = 100

export const getAlarmEvents = async (filter: AlarmEventFilter = {}) => {
    const response = await instance.get<ApiResponse<AlarmEventPage>>('/notification-events', {
        params: { per_page: DEFAULT_PER_PAGE, ...filter },
    })
    return response.data
}

export const resolveAlarmEvent = async (id: string, notes: string) => {
    const response = await instance.patch<ApiResponse<null>>(`/notification-events/${id}/resolve`, { notes })
    return response.data
}
