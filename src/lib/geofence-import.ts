import type { LngLat } from '@/lib/geofence-shape'
import { KML_MIME_TYPE, parseKmlPolygons, type KmlPolygonRing } from '@/lib/kml'

export type ImportedZone = KmlPolygonRing

/** El servidor acepta hasta 500 vértices por polígono. */
export const MAX_IMPORT_VERTICES = 500
export const MAX_IMPORT_ZONES = 50
export const ACCEPTED_ZONE_FILES = `.kml,.geojson,.json,${KML_MIME_TYPE},application/geo+json`

const MIN_VERTICES = 3
const NAME_PROPERTIES = ['name', 'nombre', 'Name', 'title']

function perpendicularDistance(point: LngLat, start: LngLat, end: LngLat): number {
    const [dx, dy] = [end[0] - start[0], end[1] - start[1]]
    if (dx === 0 && dy === 0) return Math.hypot(point[0] - start[0], point[1] - start[1])
    return Math.abs(dy * point[0] - dx * point[1] + end[0] * start[1] - end[1] * start[0]) / Math.hypot(dx, dy)
}

function douglasPeucker(points: LngLat[], tolerance: number): LngLat[] {
    if (points.length < 3) return points
    const last = points.length - 1
    let farthest = 0
    let index = 0
    for (let i = 1; i < last; i += 1) {
        const distance = perpendicularDistance(points[i], points[0], points[last])
        if (distance > farthest) {
            farthest = distance
            index = i
        }
    }
    if (farthest <= tolerance) return [points[0], points[last]]
    return [...douglasPeucker(points.slice(0, index + 1), tolerance).slice(0, -1), ...douglasPeucker(points.slice(index), tolerance)]
}

/** Reduce los vértices quitando los que menos cambian la forma, hasta caber en el máximo. */
export function simplifyRing(ring: LngLat[], maxVertices = MAX_IMPORT_VERTICES): LngLat[] {
    let tolerance = 1e-6
    let simplified = ring
    while (simplified.length > maxVertices) {
        simplified = douglasPeucker([...ring, ring[0]], tolerance).slice(0, -1)
        tolerance *= 2
    }
    return simplified
}

function ringsOfGeometry(geometry: GeoJSON.Geometry | null): LngLat[][] {
    if (!geometry) return []
    if (geometry.type === 'Polygon') return [geometry.coordinates[0] as LngLat[]]
    if (geometry.type === 'MultiPolygon') return geometry.coordinates.map((polygon) => polygon[0] as LngLat[])
    if (geometry.type === 'GeometryCollection') return geometry.geometries.flatMap((item) => ringsOfGeometry(item))
    return []
}

function nameOf(feature: GeoJSON.Feature): string {
    const key = NAME_PROPERTIES.find((property) => typeof feature.properties?.[property] === 'string')
    return key ? String(feature.properties?.[key]).trim() : ''
}

function featuresOf(parsed: GeoJSON.GeoJSON): GeoJSON.Feature[] {
    if (parsed.type === 'FeatureCollection') return parsed.features
    if (parsed.type === 'Feature') return [parsed]
    return [{ type: 'Feature', properties: null, geometry: parsed }]
}

export function parseGeoJsonZones(text: string): ImportedZone[] {
    const zones: ImportedZone[] = []
    for (const feature of featuresOf(JSON.parse(text) as GeoJSON.GeoJSON)) {
        const rings = ringsOfGeometry(feature.geometry)
        rings.forEach((closed, index) => {
            const ring = closed.slice(0, -1)
            if (ring.length < MIN_VERTICES) return
            const suffix = rings.length > 1 ? ` (${index + 1})` : ''
            zones.push({
                name: `${nameOf(feature) || 'Zona importada'}${suffix}`,
                ring: ring.map(([longitude, latitude]) => [longitude, latitude] as LngLat),
            })
        })
    }
    return zones
}

/** Zonas de un archivo KML o GeoJSON, con los vértices ya reducidos al máximo permitido. Lanza si no se entiende. */
export function parseZoneFile(fileName: string, text: string): ImportedZone[] {
    const isKml = fileName.toLowerCase().endsWith('.kml') || text.trimStart().startsWith('<')
    const zones = isKml ? parseKmlPolygons(text) : parseGeoJsonZones(text)
    return zones.map((zone) => ({ ...zone, ring: simplifyRing(zone.ring) }))
}
