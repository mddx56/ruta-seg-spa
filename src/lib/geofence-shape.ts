import type { GeoPoint } from '@/lib/google-maps'
import type { Geofence, GeofenceInput, GeofencePoint } from '@/types/geofence'

export type LngLat = [number, number]

export type DrawnShape =
    | { type: 'CIRCLE'; center: LngLat; radius: number }
    | { type: 'POLYGON'; ring: LngLat[] }

export const DRAW_MODE_CIRCLE = 'circle'
export const DRAW_MODE_POLYGON = 'polygon'

const METERS_PER_KILOMETER = 1000
const MIN_POLYGON_VERTICES = 3
const RADIUS_DECIMALS = 2
const EARTH_RADIUS_METERS = 6371008.8

function sameVertex(a: LngLat, b: LngLat): boolean {
    return a[0] === b[0] && a[1] === b[1]
}

function openRing(ring: LngLat[]): LngLat[] {
    return ring.length > 1 && sameVertex(ring[0], ring[ring.length - 1]) ? ring.slice(0, -1) : ring
}

function centroidOf(ring: LngLat[]): LngLat {
    const total = ring.reduce<LngLat>((sum, [longitude, latitude]) => [sum[0] + longitude, sum[1] + latitude], [0, 0])
    return [total[0] / ring.length, total[1] / ring.length]
}

function haversineMeters(from: LngLat, to: LngLat): number {
    const toRadians = (degrees: number) => (degrees * Math.PI) / 180
    const deltaLatitude = toRadians(to[1] - from[1])
    const deltaLongitude = toRadians(to[0] - from[0])
    const a =
        Math.sin(deltaLatitude / 2) ** 2 +
        Math.cos(toRadians(from[1])) * Math.cos(toRadians(to[1])) * Math.sin(deltaLongitude / 2) ** 2
    return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/** Forma dibujada por Terra Draw: el círculo es un polígono con su radio en kilómetros como propiedad. */
export function shapeFromDrawFeature(feature: GeoJSON.Feature): DrawnShape | null {
    if (feature.geometry.type !== 'Polygon') return null
    const ring = openRing(feature.geometry.coordinates[0] as LngLat[])

    if (feature.properties?.mode === DRAW_MODE_CIRCLE) {
        const center = centroidOf(ring)
        const declared = Number(feature.properties.radiusKilometers) * METERS_PER_KILOMETER
        const radius = Number.isFinite(declared) && declared > 0 ? declared : haversineMeters(center, ring[0])
        return { type: 'CIRCLE', center, radius: Number(radius.toFixed(RADIUS_DECIMALS)) }
    }

    return ring.length >= MIN_POLYGON_VERTICES ? { type: 'POLYGON', ring } : null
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

/** La geocerca guardada como feature de Terra Draw, con la geometría que ya calculó PostGIS. */
export function drawFeatureFromGeofence(geofence: Geofence): GeoJSON.Feature<GeoJSON.Polygon> | null {
    if (!geofence.geometry) return null
    const properties =
        geofence.type === 'CIRCLE'
            ? { mode: DRAW_MODE_CIRCLE, radiusKilometers: (geofence.radius ?? 0) / METERS_PER_KILOMETER }
            : { mode: DRAW_MODE_POLYGON }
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

/** Punto de referencia de una forma: el centro del círculo o el centroide del polígono. */
export function shapeCenter(shape: DrawnShape): GeoPoint {
    const [longitude, latitude] = shape.type === 'CIRCLE' ? shape.center : centroidOf(shape.ring)
    return { latitude, longitude }
}

export function geofenceCenter(geofence: Geofence): GeoPoint | null {
    const shape = shapeFromGeofence(geofence)
    return shape ? shapeCenter(shape) : null
}

export function describeGeofence(geofence: Pick<Geofence, 'type' | 'radius' | 'points'>): string {
    if (geofence.type === 'CIRCLE') return `Círculo de ${Math.round(geofence.radius ?? 0)} m`
    return `Polígono de ${geofence.points.length} vértices`
}
