import { apiClient } from '@/services/api-client'
import type { Route, RouteFormValues, LiveVehicleResponse, EtaResponse } from '@/types/micro'

export const getRoutes = () => apiClient.get<Route[]>('/routes')

export const getRoute = (id: string) => apiClient.get<Route>(`/routes/${id}`)

export const createRoute = (data: RouteFormValues) => apiClient.post<Route>('/routes', data)

export const updateRoute = (id: string, data: RouteFormValues) =>
    apiClient.put<Route>(`/routes/${id}`, data)

export const setRouteStatus = (id: string) => apiClient.patch<null>(`/routes/${id}/status`)

export const getRouteLive = (id: string) =>
    apiClient.get<LiveVehicleResponse[]>(`/routes/${id}/live`)

export const getRouteEta = (id: string, lat: number, lon: number) =>
    apiClient.get<EtaResponse[]>(`/routes/${id}/eta`, { params: { lat, lon } })
