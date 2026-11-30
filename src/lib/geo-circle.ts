import type { LngLat } from '@/lib/geofence-shape'

const EARTH_RADIUS_METERS = 6371008.8
const DEFAULT_STEPS = 64

const toRadians = (degrees: number) => (degrees * Math.PI) / 180
const toDegrees = (radians: number) => (radians * 180) / Math.PI

/** Polígono cerrado que aproxima un círculo geodésico; sirve de forma inicial para el editor de geocercas. */
export function circlePolygon(center: LngLat, radiusMeters: number, steps = DEFAULT_STEPS): GeoJSON.Polygon {
    const latitude = toRadians(center[1])
    const longitude = toRadians(center[0])
    const angularDistance = radiusMeters / EARTH_RADIUS_METERS

    const ring: LngLat[] = Array.from({ length: steps }, (_, index) => {
        const bearing = (2 * Math.PI * index) / steps
        const pointLatitude = Math.asin(
            Math.sin(latitude) * Math.cos(angularDistance) + Math.cos(latitude) * Math.sin(angularDistance) * Math.cos(bearing),
        )
        const pointLongitude =
            longitude +
            Math.atan2(
                Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(latitude),
                Math.cos(angularDistance) - Math.sin(latitude) * Math.sin(pointLatitude),
            )
        return [toDegrees(pointLongitude), toDegrees(pointLatitude)]
    })

    return { type: 'Polygon', coordinates: [[...ring, ring[0]]] }
}
