import { circlePolygon } from '@/lib/geo-circle'
import { shapeFromGeofence, type LngLat } from '@/lib/geofence-shape'
import { buildKml, KML_MIME_TYPE, type KmlPlacemark } from '@/lib/kml'
import type { Geofence } from '@/types/geofence'
import type { StopData, TimelineEvent, TripData } from '@/types/route-history'

export interface KmlFile {
    fileName: string
    content: string
}

const TRIP_COLOR = '#2563eb'
const STOP_COLOR = '#dc2626'

const safeFileName = (name: string) => name.replace(/[^\w\-]+/g, '_').replace(/^_+|_+$/g, '') || 'exportacion'

function tripPlacemark(event: TimelineEvent, number: number): KmlPlacemark | null {
    const trip = event.data as TripData
    const coordinates = (trip.points ?? []).map((point) => [point.longitude, point.latitude] as LngLat)
    if (coordinates.length < 2) return null
    return {
        name: `Viaje ${number}`,
        description: `${event.start_time} a ${event.end_time} · ${Math.round(trip.distance_km * 100) / 100} km · máx. ${trip.max_speed} km/h`,
        color: TRIP_COLOR,
        geometry: { type: 'LineString', coordinates },
    }
}

function stopPlacemark(event: TimelineEvent, number: number): KmlPlacemark {
    const stop = event.data as StopData
    return {
        name: `Parada ${number}`,
        description: [`${event.start_time} a ${event.end_time}`, event.duration, stop.address].filter(Boolean).join(' · '),
        color: STOP_COLOR,
        geometry: { type: 'Point', coordinates: [stop.longitude, stop.latitude] },
    }
}

/** Recorrido de un vehículo: una línea por viaje y un punto por parada. */
export function routeKml(events: TimelineEvent[], vehicleLabel: string, date: string): KmlFile {
    let trips = 0
    let stops = 0
    const placemarks = events.flatMap((event): KmlPlacemark[] => {
        if (event.type === 'trip') {
            trips += 1
            const placemark = tripPlacemark(event, trips)
            return placemark ? [placemark] : []
        }
        if (event.type === 'stop') {
            stops += 1
            return [stopPlacemark(event, stops)]
        }
        return []
    })
    return {
        fileName: `${safeFileName(`recorrido_${vehicleLabel}_${date}`)}.kml`,
        content: buildKml(`Recorrido ${vehicleLabel} ${date}`.trim(), placemarks),
    }
}

/** Geocercas como polígonos; el círculo se exporta como un polígono de 64 lados. */
export function geofencesKml(geofences: Geofence[]): KmlFile {
    const placemarks = geofences.flatMap((geofence): KmlPlacemark[] => {
        const shape = shapeFromGeofence(geofence)
        if (!shape) return []
        const ring = shape.type === 'CIRCLE' ? (circlePolygon(shape.center, shape.radius).coordinates[0].slice(0, -1) as LngLat[]) : shape.ring
        return [{ name: geofence.name, description: geofence.description, color: geofence.color, geometry: { type: 'Polygon', ring } }]
    })
    return { fileName: 'geocercas.kml', content: buildKml('Geocercas', placemarks) }
}

/** Descarga un texto como archivo desde el navegador. */
export function downloadKml({ fileName, content }: KmlFile) {
    const url = URL.createObjectURL(new Blob([content], { type: KML_MIME_TYPE }))
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
}
