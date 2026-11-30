export type GeofenceShape = 'CIRCLE' | 'POLYGON'

export interface GeofencePoint {
    latitude: number
    longitude: number
    sequence: number
}

export interface Geofence {
    id: string
    name: string
    description?: string
    color?: string
    type: GeofenceShape
    radius?: number
    version: number
    points: GeofencePoint[]
    geometry?: GeoJSON.Polygon
    created_at: string
    status: boolean
}

export interface GeofenceInput {
    name: string
    description?: string
    color?: string
    type: GeofenceShape
    radius?: number
    points: GeofencePoint[]
}

export const DEFAULT_GEOFENCE_COLOR = '#3b82f6'
