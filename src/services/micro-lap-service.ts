import { apiClient } from '@/services/api-client'
import type { Lap } from '@/types/micro'

export const getLaps = () => apiClient.get<Lap[]>('/laps')

export const getLap = (id: string) => apiClient.get<Lap>(`/laps/${id}`)
