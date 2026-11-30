import { describe, expect, test } from 'bun:test'

import {
    formatCoordinates,
    MAX_ROUTE_WAYPOINTS,
    mapsDirectionsUrl,
    mapsPlaceUrl,
    mapsRouteUrl,
    mapsStreetViewUrl,
    parseCoordinateText,
    parseMapsInput,
    sampleEvenly,
    whatsappShareUrl,
} from './google-maps'

const SANTA_CRUZ = { latitude: -17.78629, longitude: -63.18117 }

function expectPoint(input: string, expected: { latitude: number; longitude: number }, source?: string) {
    const result = parseMapsInput(input)
    expect(result.kind).toBe('point')
    if (result.kind !== 'point') return
    expect(result.point.latitude).toBeCloseTo(expected.latitude, 4)
    expect(result.point.longitude).toBeCloseTo(expected.longitude, 4)
    if (source) expect(result.source).toBe(source)
}

describe('coordenadas escritas a mano', () => {
    test('decimales separados por coma', () => expectPoint('-17.78629, -63.18117', SANTA_CRUZ, 'coordinates'))
    test('decimales sin espacio', () => expectPoint('-17.78629,-63.18117', SANTA_CRUZ))
    test('decimales separados por espacio', () => expectPoint('-17.78629 -63.18117', SANTA_CRUZ))
    test('con hemisferio, incluida la O de oeste', () => expectPoint('17.78629 S, 63.18117 O', SANTA_CRUZ))
    test('con hemisferio W', () => expectPoint('17.78629°S 63.18117°W', SANTA_CRUZ))
    test('en grados, minutos y segundos', () => expectPoint('17°47\'10.6"S 63°10\'52.2"W', SANTA_CRUZ))
    test('rechaza latitud fuera de rango', () => expect(parseCoordinateText('95.1, 10.2')).toBeNull())
    test('rechaza longitud fuera de rango', () => expect(parseCoordinateText('10.1, 190.2')).toBeNull())
    test('rechaza texto cualquiera', () => expect(parseMapsInput('plaza principal').kind).toBe('invalid'))
    test('rechaza vacío', () => expect(parseMapsInput('   ').kind).toBe('invalid'))
})

describe('enlaces largos de Google Maps', () => {
    test('pin del lugar con !3d y !4d, que gana sobre el centro del mapa', () =>
        expectPoint(
            'https://www.google.com/maps/place/Plaza+24+de+Septiembre/@-17.7834,-63.1821,17z/data=!3m1!4b1!4m6!3m5!1s0x93f1e8:0x1!8m2!3d-17.78629!4d-63.18117!16s',
            SANTA_CRUZ,
            'pin',
        ))
    test('parámetro q', () => expectPoint('https://maps.google.com/?q=-17.78629,-63.18117&z=15', SANTA_CRUZ, 'query'))
    test('parámetro q con la coma codificada', () =>
        expectPoint('https://www.google.com/maps?q=-17.78629%2C-63.18117', SANTA_CRUZ, 'query'))
    test('parámetro ll', () => expectPoint('https://maps.google.com/maps?ll=-17.78629,-63.18117', SANTA_CRUZ, 'query'))
    test('enlace oficial de búsqueda con query', () =>
        expectPoint('https://www.google.com/maps/search/?api=1&query=-17.78629,-63.18117', SANTA_CRUZ, 'query'))
    test('enlace oficial de ruta con destination', () =>
        expectPoint('https://www.google.com/maps/dir/?api=1&destination=-17.78629,-63.18117', SANTA_CRUZ, 'query'))
    test('coordenadas en la ruta de /search/', () =>
        expectPoint('https://www.google.com/maps/search/-17.78629,-63.18117', SANTA_CRUZ, 'path'))
    test('coordenadas en la ruta de /place/', () =>
        expectPoint('https://www.google.com/maps/place/-17.78629,-63.18117', SANTA_CRUZ, 'path'))
    test('solo el centro del mapa', () =>
        expectPoint('https://www.google.com/maps/@-17.78629,-63.18117,15z', SANTA_CRUZ, 'viewport'))
    test('dominio de otro país', () => expectPoint('https://www.google.com.bo/maps?q=-17.78629,-63.18117', SANTA_CRUZ))
    test('sin esquema', () => expectPoint('google.com/maps/@-17.78629,-63.18117,15z', SANTA_CRUZ))
    test('lugar por nombre, sin coordenadas', () =>
        expect(parseMapsInput('https://www.google.com/maps/place/Plaza+24+de+Septiembre').kind).toBe('no-coordinates'))
    test('un dominio que no es de Google', () => expect(parseMapsInput('https://example.com/maps?q=-17.7,-63.1').kind).toBe('invalid'))
    test('un dominio que solo contiene google.com', () =>
        expect(parseMapsInput('https://google.com.evil.example/maps?q=-17.7,-63.1').kind).toBe('invalid'))
})

describe('enlaces cortos', () => {
    test('maps.app.goo.gl', () => {
        const result = parseMapsInput('https://maps.app.goo.gl/AbCdEf123')
        expect(result).toEqual({ kind: 'short-link', url: 'https://maps.app.goo.gl/AbCdEf123' })
    })
    test('goo.gl/maps sin esquema', () => {
        const result = parseMapsInput('goo.gl/maps/AbCdEf123')
        expect(result.kind).toBe('short-link')
    })
})

describe('enlaces hacia Google Maps', () => {
    test('abrir el punto', () =>
        expect(mapsPlaceUrl(SANTA_CRUZ)).toBe('https://www.google.com/maps/search/?api=1&query=-17.78629,-63.18117'))
    test('cómo llegar', () =>
        expect(mapsDirectionsUrl(SANTA_CRUZ)).toBe('https://www.google.com/maps/dir/?api=1&destination=-17.78629,-63.18117'))
    test('Street View', () =>
        expect(mapsStreetViewUrl(SANTA_CRUZ)).toBe(
            'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-17.78629,-63.18117',
        ))
    test('WhatsApp lleva el enlace y el mensaje codificados', () => {
        const url = whatsappShareUrl(SANTA_CRUZ, 'Mi auto')
        expect(url.startsWith('https://wa.me/?text=')).toBe(true)
        expect(decodeURIComponent(url.split('text=')[1])).toBe(`Mi auto: ${mapsPlaceUrl(SANTA_CRUZ)}`)
    })
    test('formato de coordenadas con seis decimales', () => expect(formatCoordinates(SANTA_CRUZ)).toBe('-17.786290, -63.181170'))
    test('lo que se genera se vuelve a leer', () => {
        const result = parseMapsInput(mapsPlaceUrl(SANTA_CRUZ))
        expect(result.kind).toBe('point')
    })
})

describe('ruta aproximada', () => {
    const line = (count: number) => Array.from({ length: count }, (_, index) => ({ latitude: -17 - index / 1000, longitude: -63 }))

    test('sin dos puntos no hay ruta', () => {
        expect(mapsRouteUrl([])).toBeNull()
        expect(mapsRouteUrl(line(1))).toBeNull()
    })

    test('con dos puntos solo hay origen y destino', () => {
        const url = mapsRouteUrl(line(2)) as string
        expect(url).toContain('origin=-17,-63')
        expect(url).toContain('destination=-17.001,-63')
        expect(url).not.toContain('waypoints')
    })

    test('nunca pasa de 9 paradas y conserva primero y último', () => {
        const points = line(500)
        const url = new URL(mapsRouteUrl(points) as string)
        expect(url.searchParams.get('waypoints')?.split('|')).toHaveLength(MAX_ROUTE_WAYPOINTS)
        expect(url.searchParams.get('origin')).toBe('-17,-63')
        expect(url.searchParams.get('destination')).toBe(`${points[499].latitude},-63`)
    })

    test('sampleEvenly reparte parejo', () => {
        expect(sampleEvenly([0, 1, 2, 3, 4], 3)).toEqual([0, 2, 4])
        expect(sampleEvenly([1, 2], 5)).toEqual([1, 2])
    })
})
