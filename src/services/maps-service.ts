import type { GeoPoint } from '@/lib/google-maps'
import instance from './api'

interface ApiResponse<T> {
    status: boolean
    message: string
    data: T
}

/** Sigue un enlace corto de Google Maps en el servidor y devuelve la dirección final. */
export const resolveMapsLink = async (url: string): Promise<string> => {
    const response = await instance.post<ApiResponse<{ url: string }>>('/maps/resolve-link', { url })
    return response.data.data.url
}

export interface Place {
    label: string
    latitude: number
    longitude: number
}

/** Lugares que coinciden con el texto; `near` prioriza los cercanos al punto indicado. */
export const searchPlaces = async (query: string, near?: GeoPoint): Promise<Place[]> => {
    const response = await instance.get<ApiResponse<Place[]>>('/maps/geocode', {
        params: { q: query, lat: near?.latitude, lng: near?.longitude },
    })
    return response.data.data
}

/** Dirección más cercana a un punto, o null si no hay. */
export const reverseGeocode = async (point: GeoPoint): Promise<Place | null> => {
    const response = await instance.get<ApiResponse<{ place: Place | null }>>('/maps/reverse', {
        params: { lat: point.latitude, lng: point.longitude },
    })
    return response.data.data.place
}
