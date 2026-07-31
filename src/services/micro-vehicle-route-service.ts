import { apiClient } from '@/services/api-client'
import type {
    VehicleRoute,
    VehicleRouteFormValues,
    RegisterMicroRequest,
    RegisterMicroResponse,
} from '@/types/micro'

export const getVehicleRoutes = () => apiClient.get<VehicleRoute[]>('/vehicle-routes')

export const getVehicleRoute = (id: string) =>
    apiClient.get<VehicleRoute>(`/vehicle-routes/${id}`)

export const createVehicleRoute = (data: VehicleRouteFormValues) =>
    apiClient.post<VehicleRoute>('/vehicle-routes', data)

export const updateVehicleRoute = (id: string, data: VehicleRouteFormValues) =>
    apiClient.put<VehicleRoute>(`/vehicle-routes/${id}`, data)

export const setVehicleRouteStatus = (id: string) =>
    apiClient.patch<null>(`/vehicle-routes/${id}/status`)

export const registerMicro = (data: RegisterMicroRequest) =>
    apiClient.post<RegisterMicroResponse>('/vehicle-routes/register-micro', data)
