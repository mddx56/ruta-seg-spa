import { apiClient } from '@/services/api-client'
import type { RouteFare, RouteFareFormValues } from '@/types/micro'

export const getRouteFares = () => apiClient.get<RouteFare[]>('/route-fares')

export const getRouteFare = (id: string) => apiClient.get<RouteFare>(`/route-fares/${id}`)

export const createRouteFare = (data: RouteFareFormValues) =>
    apiClient.post<RouteFare>('/route-fares', data)

export const updateRouteFare = (id: string, data: RouteFareFormValues) =>
    apiClient.put<RouteFare>(`/route-fares/${id}`, data)

export const setRouteFareStatus = (id: string) =>
    apiClient.patch<null>(`/route-fares/${id}/status`)
