import type { LngLat } from '@/lib/geofence-shape'
import type { Geofence } from '@/types/geofence'

/** Punto dentro de un anillo por conteo de cruces de rayo (los círculos también llegan como polígono). */
function insideRing(point: LngLat, ring: LngLat[]): boolean {
    let inside = false
    for (let current = 0, previous = ring.length - 1; current < ring.length; previous = current++) {
        const [currentLng, currentLat] = ring[current]
        const [previousLng, previousLat] = ring[previous]
        const crosses =
            currentLat > point[1] !== previousLat > point[1] &&
            point[0] < ((previousLng - currentLng) * (point[1] - currentLat)) / (previousLat - currentLat) + currentLng
        if (crosses) inside = !inside
    }
    return inside
}

export function geofenceContains(geofence: Pick<Geofence, 'geometry'>, longitude: number, latitude: number): boolean {
    const ring = geofence.geometry?.coordinates[0] as LngLat[] | undefined
    return !!ring && insideRing([longitude, latitude], ring)
}

export function countInside<T extends { latitude: number; longitude: number }>(
    geofence: Pick<Geofence, 'geometry'>,
    devices: T[],
): number {
    return devices.filter((device) => geofenceContains(geofence, device.longitude, device.latitude)).length
}
