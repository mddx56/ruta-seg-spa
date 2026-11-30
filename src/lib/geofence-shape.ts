import type { Geofence, GeofenceInput, GeofencePoint } from '@/types/geofence'

export type LngLat = [number, number]

export type DrawnShape =
    | { type: 'CIRCLE'; center: LngLat; radius: number }
    | { type: 'POLYGON'; ring: LngLat[] }

const METERS_PER_KILOMETER = 1000
const MIN_POLYGON_VERTICES = 3
const RADIUS_DECIMALS = 2

interface CircleProperties {
    isCircle?: boolean
    center?: LngLat
    radiusInKm?: number
}

function sameVertex(a: LngLat, b: LngLat): boolean {
    return a[0] === b[0] && a[1] === b[1]
}

export function shapeFromFeature(feature: GeoJSON.Feature): DrawnShape | null {
    const properties = (feature.properties ?? {}) as CircleProperties
    if (properties.isCircle && properties.center && properties.radiusInKm) {
        const radius = Number((properties.radiusInKm * METERS_PER_KILOMETER).toFixed(RADIUS_DECIMALS))
        return { type: 'CIRCLE', center: properties.center, radius }
    }

    if (feature.geometry.type !== 'Polygon') return null
    const ring = feature.geometry.coordinates[0] as LngLat[]
    const open = ring.length > 1 && sameVertex(ring[0], ring[ring.length - 1]) ? ring.slice(0, -1) : ring
    return open.length >= MIN_POLYGON_VERTICES ? { type: 'POLYGON', ring: open } : null
}

export function shapeFromGeofence(geofence: Geofence): DrawnShape | null {
    const ordered = [...geofence.points].sort((a, b) => a.sequence - b.sequence)
    if (geofence.type === 'CIRCLE') {
        const center = ordered[0]
        if (!center || !geofence.radius) return null
        return { type: 'CIRCLE', center: [center.longitude, center.latitude], radius: geofence.radius }
    }
    return { type: 'POLYGON', ring: ordered.map((point) => [point.longitude, point.latitude] as LngLat) }
}

export function featureFromGeofence(geofence: Geofence): GeoJSON.Feature | null {
    if (!geofence.geometry) return null
    const shape = shapeFromGeofence(geofence)
    if (!shape) return null

    const properties =
        shape.type === 'CIRCLE'
            ? { isCircle: true, center: shape.center, radiusInKm: shape.radius / METERS_PER_KILOMETER }
            : {}
    return { type: 'Feature', properties, geometry: geofence.geometry }
}

export function shapeToInput(shape: DrawnShape): Pick<GeofenceInput, 'type' | 'radius' | 'points'> {
    if (shape.type === 'CIRCLE') {
        const [longitude, latitude] = shape.center
        return { type: 'CIRCLE', radius: shape.radius, points: [{ latitude, longitude, sequence: 1 }] }
    }
    const points: GeofencePoint[] = shape.ring.map(([longitude, latitude], index) => ({
        latitude,
        longitude,
        sequence: index + 1,
    }))
    return { type: 'POLYGON', points }
}

export function describeGeofence(geofence: Pick<Geofence, 'type' | 'radius' | 'points'>): string {
    if (geofence.type === 'CIRCLE') return `Círculo de ${Math.round(geofence.radius ?? 0)} m`
    return `Polígono de ${geofence.points.length} vértices`
}
