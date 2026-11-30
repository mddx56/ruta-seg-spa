import instance from './api'
import type { Geofence, GeofenceInput } from '@/types/geofence'

interface ApiResponse<T> {
    status: boolean
    message: string
    data: T
}

export const getGeofences = async (includeInactive = false) => {
    const response = await instance.get<ApiResponse<Geofence[]>>('/geofences', {
        params: includeInactive ? { include_inactive: true } : undefined,
    })
    return response.data
}

export const createGeofence = async (values: GeofenceInput) => {
    const response = await instance.post<ApiResponse<Geofence>>('/geofences', values)
    return response.data
}

export const updateGeofence = async (id: string, values: GeofenceInput) => {
    const response = await instance.put<ApiResponse<Geofence>>(`/geofences/${id}`, values)
    return response.data
}

export const toggleGeofenceStatus = async (id: string) => {
    const response = await instance.patch<ApiResponse<null>>(`/geofences/${id}/status`)
    return response.data
}

export const deleteGeofence = async (id: string) => {
    const response = await instance.delete<ApiResponse<null>>(`/geofences/${id}`)
    return response.data
}
