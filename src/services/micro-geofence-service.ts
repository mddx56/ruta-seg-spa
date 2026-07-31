import { apiClient } from '@/services/api-client'
import type { Geofence, GeofenceFormValues } from '@/types/micro'

export const getGeofences = () => apiClient.get<Geofence[]>('/geofences')

export const getGeofence = (id: string) => apiClient.get<Geofence>(`/geofences/${id}`)

export const createGeofence = (data: GeofenceFormValues) =>
    apiClient.post<Geofence>('/geofences', data)

export const updateGeofence = (id: string, data: GeofenceFormValues) =>
    apiClient.put<Geofence>(`/geofences/${id}`, data)

export const setGeofenceStatus = (id: string) =>
    apiClient.patch<null>(`/geofences/${id}/status`)
