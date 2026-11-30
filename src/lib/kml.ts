import type { LngLat } from '@/lib/geofence-shape'

export type KmlGeometry =
    | { type: 'Point'; coordinates: LngLat }
    | { type: 'LineString'; coordinates: LngLat[] }
    | { type: 'Polygon'; ring: LngLat[] }

export interface KmlPlacemark {
    name: string
    description?: string
    /** Color web #rrggbb de la línea o el borde. */
    color?: string
    geometry: KmlGeometry
}

export interface KmlPolygonRing {
    name: string
    ring: LngLat[]
}

export const KML_MIME_TYPE = 'application/vnd.google-earth.kml+xml'

const DEFAULT_COLOR = '#3b82f6'
const XML_ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
const XML_ENTITY_NAMES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => XML_ENTITIES[char])

function decodeXml(text: string): string {
    const withoutCdata = text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    return withoutCdata.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity: string) => {
        if (entity[0] !== '#') return XML_ENTITY_NAMES[entity.toLowerCase()]
        const code = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10)
        return String.fromCodePoint(code)
    })
}

/** KML guarda el color como aabbggrr. */
export function kmlColor(hex: string): string {
    const clean = /^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : DEFAULT_COLOR.slice(1)
    return `ff${clean.slice(4, 6)}${clean.slice(2, 4)}${clean.slice(0, 2)}`.toLowerCase()
}

const coordinateText = (points: LngLat[]) => points.map(([longitude, latitude]) => `${longitude},${latitude},0`).join(' ')

function geometryXml(geometry: KmlGeometry): string {
    switch (geometry.type) {
        case 'Point':
            return `<Point><coordinates>${coordinateText([geometry.coordinates])}</coordinates></Point>`
        case 'LineString':
            return `<LineString><tessellate>1</tessellate><coordinates>${coordinateText(geometry.coordinates)}</coordinates></LineString>`
        case 'Polygon': {
            const closed = [...geometry.ring, geometry.ring[0]]
            return `<Polygon><outerBoundaryIs><LinearRing><coordinates>${coordinateText(closed)}</coordinates></LinearRing></outerBoundaryIs></Polygon>`
        }
    }
}

function placemarkXml(placemark: KmlPlacemark): string {
    const color = kmlColor(placemark.color ?? DEFAULT_COLOR)
    const style = `<Style><LineStyle><color>${color}</color><width>4</width></LineStyle><PolyStyle><color>55${color.slice(2)}</color></PolyStyle></Style>`
    const description = placemark.description ? `<description>${escapeXml(placemark.description)}</description>` : ''
    return `<Placemark><name>${escapeXml(placemark.name)}</name>${description}${style}${geometryXml(placemark.geometry)}</Placemark>`
}

export function buildKml(name: string, placemarks: KmlPlacemark[]): string {
    return (
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${escapeXml(name)}</name>` +
        `${placemarks.map(placemarkXml).join('')}</Document></kml>\n`
    )
}

function parseCoordinates(text: string): LngLat[] {
    return text
        .trim()
        .split(/\s+/)
        .map((triplet) => triplet.split(',').map(Number))
        .filter(([longitude, latitude]) => Number.isFinite(longitude) && Number.isFinite(latitude))
        .map(([longitude, latitude]) => [longitude, latitude] as LngLat)
}

function withoutClosingVertex(ring: LngLat[]): LngLat[] {
    const last = ring[ring.length - 1]
    return ring.length > 1 && ring[0][0] === last[0] && ring[0][1] === last[1] ? ring.slice(0, -1) : ring
}

const PLACEMARK_PATTERN = /<(?:\w+:)?Placemark\b[\s\S]*?<\/(?:\w+:)?Placemark>/gi
const NAME_PATTERN = /<(?:\w+:)?name\b[^>]*>([\s\S]*?)<\/(?:\w+:)?name>/i
const POLYGON_PATTERN = /<(?:\w+:)?Polygon\b[\s\S]*?<\/(?:\w+:)?Polygon>/gi
const OUTER_RING_PATTERN = /<(?:\w+:)?outerBoundaryIs\b[\s\S]*?<(?:\w+:)?coordinates\b[^>]*>([\s\S]*?)<\/(?:\w+:)?coordinates>/i

/** Lee los polígonos de un KML (el contorno exterior de cada uno); ignora puntos y líneas. */
export function parseKmlPolygons(text: string): KmlPolygonRing[] {
    const result: KmlPolygonRing[] = []
    for (const placemark of text.match(PLACEMARK_PATTERN) ?? []) {
        const name = decodeXml(placemark.match(NAME_PATTERN)?.[1] ?? '').trim()
        const polygons = placemark.match(POLYGON_PATTERN) ?? []
        polygons.forEach((polygon, index) => {
            const coordinates = polygon.match(OUTER_RING_PATTERN)?.[1]
            if (!coordinates) return
            const ring = withoutClosingVertex(parseCoordinates(coordinates))
            if (ring.length < 3) return
            const suffix = polygons.length > 1 ? ` (${index + 1})` : ''
            result.push({ name: `${name || 'Zona importada'}${suffix}`, ring })
        })
    }
    return result
}
