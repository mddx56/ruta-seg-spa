export interface GeoPoint {
    latitude: number
    longitude: number
}

export type PointSource = 'coordinates' | 'pin' | 'query' | 'path' | 'viewport'

export type MapsInputResult =
    | { kind: 'point'; point: GeoPoint; source: PointSource }
    | { kind: 'short-link'; url: string }
    | { kind: 'no-coordinates' }
    | { kind: 'invalid' }

const MAPS_BASE_URL = 'https://www.google.com/maps'
const COORDINATE_DECIMALS = 6
const MAX_LATITUDE = 90
const MAX_LONGITUDE = 180

const SHORT_LINK_HOSTS = new Set(['maps.app.goo.gl', 'goo.gl'])
const GOOGLE_HOST = /^(www\.|maps\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/i
const SCHEMELESS_LINK = /^(maps\.app\.goo\.gl|goo\.gl|(www\.|maps\.)?google\.[a-z.]+)\//i

const PIN_PATTERN = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/
const VIEWPORT_PATTERN = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/
const POINT_PARAMETERS = ['q', 'query', 'll', 'destination', 'daddr', 'center', 'viewpoint'] as const

const DECIMAL_PAIR = /^\s*(-?\d{1,3}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/
const HEMISPHERE_PAIR =
    /^\s*(\d{1,3}(?:\.\d+)?)\s*°?\s*([NS])\s*[,;\s]?\s*(\d{1,3}(?:\.\d+)?)\s*°?\s*([EWO])\s*$/i
const DMS_PAIR =
    /^\s*(\d{1,3})\s*°\s*(\d{1,2})\s*['′]\s*(\d{1,2}(?:\.\d+)?)\s*["″]?\s*([NS])\s*[,;\s]?\s*(\d{1,3})\s*°\s*(\d{1,2})\s*['′]\s*(\d{1,2}(?:\.\d+)?)\s*["″]?\s*([EWO])\s*$/i

const SECONDS_PER_MINUTE = 60
const MINUTES_PER_DEGREE = 60

function validPoint(latitude: number, longitude: number): GeoPoint | null {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
    if (Math.abs(latitude) > MAX_LATITUDE || Math.abs(longitude) > MAX_LONGITUDE) return null
    return { latitude, longitude }
}

const isNegativeHemisphere = (letter: string) => ['S', 'W', 'O'].includes(letter.toUpperCase())

function withSign(value: number, hemisphere: string): number {
    return isNegativeHemisphere(hemisphere) ? -value : value
}

/** Lee coordenadas escritas a mano: decimales, con hemisferio (N, S, E, W u O) o en grados, minutos y segundos. */
export function parseCoordinateText(text: string): GeoPoint | null {
    const decimal = DECIMAL_PAIR.exec(text)
    if (decimal) return validPoint(Number(decimal[1]), Number(decimal[2]))

    const hemisphere = HEMISPHERE_PAIR.exec(text)
    if (hemisphere) {
        return validPoint(withSign(Number(hemisphere[1]), hemisphere[2]), withSign(Number(hemisphere[3]), hemisphere[4]))
    }

    const dms = DMS_PAIR.exec(text)
    if (dms) {
        const toDegrees = (degrees: string, minutes: string, seconds: string) =>
            Number(degrees) + Number(minutes) / MINUTES_PER_DEGREE + Number(seconds) / (MINUTES_PER_DEGREE * SECONDS_PER_MINUTE)
        return validPoint(
            withSign(toDegrees(dms[1], dms[2], dms[3]), dms[4]),
            withSign(toDegrees(dms[5], dms[6], dms[7]), dms[8]),
        )
    }
    return null
}

function safeDecode(value: string): string {
    try {
        return decodeURIComponent(value.replace(/\+/g, ' '))
    } catch {
        return value
    }
}

function toUrl(text: string): URL | null {
    const candidate = /^https?:\/\//i.test(text) ? text : SCHEMELESS_LINK.test(text) ? `https://${text}` : null
    if (!candidate) return null
    try {
        return new URL(candidate)
    } catch {
        return null
    }
}

function pointFromUrl(url: URL): { point: GeoPoint; source: PointSource } | null {
    const decodedHref = safeDecode(url.href)

    const pin = PIN_PATTERN.exec(decodedHref)
    if (pin) {
        const point = validPoint(Number(pin[1]), Number(pin[2]))
        if (point) return { point, source: 'pin' }
    }

    for (const name of POINT_PARAMETERS) {
        const value = url.searchParams.get(name)
        const point = value ? parseCoordinateText(safeDecode(value)) : null
        if (point) return { point, source: 'query' }
    }

    for (const segment of url.pathname.split('/')) {
        const point = segment ? parseCoordinateText(safeDecode(segment)) : null
        if (point) return { point, source: 'path' }
    }

    const viewport = VIEWPORT_PATTERN.exec(decodedHref)
    if (viewport) {
        const point = validPoint(Number(viewport[1]), Number(viewport[2]))
        if (point) return { point, source: 'viewport' }
    }
    return null
}

function parseUrl(url: URL): MapsInputResult {
    const host = url.hostname.toLowerCase()
    if (SHORT_LINK_HOSTS.has(host)) return { kind: 'short-link', url: url.href }
    if (!GOOGLE_HOST.test(host)) return { kind: 'invalid' }

    const found = pointFromUrl(url)
    return found ? { kind: 'point', ...found } : { kind: 'no-coordinates' }
}

/** Interpreta lo que el usuario pegó: coordenadas sueltas o un enlace de Google Maps (largo o corto). */
export function parseMapsInput(raw: string): MapsInputResult {
    const text = raw.trim()
    if (!text) return { kind: 'invalid' }

    const url = toUrl(text)
    if (url) return parseUrl(url)

    const point = parseCoordinateText(text)
    return point ? { kind: 'point', point, source: 'coordinates' } : { kind: 'invalid' }
}

const coordinates = (point: GeoPoint) => `${point.latitude},${point.longitude}`

export function formatCoordinates(point: GeoPoint): string {
    return `${point.latitude.toFixed(COORDINATE_DECIMALS)}, ${point.longitude.toFixed(COORDINATE_DECIMALS)}`
}

export const mapsPlaceUrl = (point: GeoPoint) => `${MAPS_BASE_URL}/search/?api=1&query=${coordinates(point)}`

export const mapsDirectionsUrl = (point: GeoPoint) => `${MAPS_BASE_URL}/dir/?api=1&destination=${coordinates(point)}`

export const mapsStreetViewUrl = (point: GeoPoint) =>
    `${MAPS_BASE_URL}/@?api=1&map_action=pano&viewpoint=${coordinates(point)}`

export function whatsappShareUrl(point: GeoPoint, message?: string): string {
    const text = message ? `${message}: ${mapsPlaceUrl(point)}` : mapsPlaceUrl(point)
    return `https://wa.me/?text=${encodeURIComponent(text)}`
}

/** Google admite hasta 9 paradas intermedias en un enlace de direcciones. */
export const MAX_ROUTE_WAYPOINTS = 9

/** Elige `count` puntos repartidos de forma pareja, conservando siempre el primero y el último. */
export function sampleEvenly<T>(items: T[], count: number): T[] {
    if (items.length <= count) return items
    if (count < 2) return items.slice(0, count)
    const last = items.length - 1
    return Array.from({ length: count }, (_, index) => items[Math.round((index * last) / (count - 1))])
}

/** Ruta aproximada por calles entre el primer punto, hasta 9 intermedios y el último. */
export function mapsRouteUrl(points: GeoPoint[]): string | null {
    if (points.length < 2) return null
    const [origin, ...rest] = sampleEvenly(points, MAX_ROUTE_WAYPOINTS + 2)
    const destination = rest.pop() as GeoPoint
    const waypoints = rest.map(coordinates).join('|')
    const base = `${MAPS_BASE_URL}/dir/?api=1&origin=${coordinates(origin)}&destination=${coordinates(destination)}&travelmode=driving`
    return waypoints ? `${base}&waypoints=${encodeURIComponent(waypoints)}` : base
}
