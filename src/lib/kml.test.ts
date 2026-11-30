import { describe, expect, test } from 'bun:test'

import { parseZoneFile, simplifyRing } from './geofence-import'
import { buildKml, kmlColor, parseKmlPolygons } from './kml'
import { geofencesKml, routeKml } from './kml-export'
import type { Geofence } from '@/types/geofence'
import type { TimelineEvent } from '@/types/route-history'

const SQUARE: [number, number][] = [
    [-63.18, -17.78],
    [-63.17, -17.78],
    [-63.17, -17.79],
    [-63.18, -17.79],
]

describe('kml', () => {
    test('el color web se invierte al formato aabbggrr', () => {
        expect(kmlColor('#3b82f6')).toBe('fff6823b')
        expect(kmlColor('no-es-color')).toBe('fff6823b')
    })

    test('escapa texto peligroso en nombres', () => {
        const kml = buildKml('A & B <x>', [])
        expect(kml).toContain('A &amp; B &lt;x&gt;')
    })

    test('un polígono exportado se vuelve a leer igual', () => {
        const kml = buildKml('Prueba', [{ name: 'Taller "Sur"', geometry: { type: 'Polygon', ring: SQUARE } }])
        const zones = parseKmlPolygons(kml)
        expect(zones).toHaveLength(1)
        expect(zones[0].name).toBe('Taller "Sur"')
        expect(zones[0].ring).toEqual(SQUARE)
    })

    test('lee KML de Google My Maps con CDATA, altura y MultiGeometry', () => {
        const text = `<kml><Document><Placemark><name><![CDATA[Zona & uno]]></name><MultiGeometry>
            <Polygon><outerBoundaryIs><LinearRing><coordinates>
              -63.18,-17.78,0 -63.17,-17.78,0 -63.17,-17.79,0 -63.18,-17.78,0
            </coordinates></LinearRing></outerBoundaryIs></Polygon>
            <Polygon><outerBoundaryIs><LinearRing><coordinates>-63.1,-17.7,0 -63.0,-17.7,0 -63.0,-17.8,0 -63.1,-17.7,0</coordinates></LinearRing></outerBoundaryIs></Polygon>
            </MultiGeometry></Placemark>
            <Placemark><name>Solo un punto</name><Point><coordinates>-63,-17,0</coordinates></Point></Placemark></Document></kml>`
        const zones = parseKmlPolygons(text)
        expect(zones.map((zone) => zone.name)).toEqual(['Zona & uno (1)', 'Zona & uno (2)'])
        expect(zones[0].ring).toHaveLength(3)
    })

    test('ignora polígonos degenerados y texto que no es KML', () => {
        expect(parseKmlPolygons('hola')).toEqual([])
        const degenerate = '<Placemark><Polygon><outerBoundaryIs><coordinates>1,1 2,2</coordinates></outerBoundaryIs></Polygon></Placemark>'
        expect(parseKmlPolygons(degenerate)).toEqual([])
    })
})

describe('importar zonas', () => {
    test('lee GeoJSON con varios polígonos y nombre', () => {
        const geojson = {
            type: 'FeatureCollection',
            features: [
                { type: 'Feature', properties: { name: 'Norte' }, geometry: { type: 'Polygon', coordinates: [[...SQUARE, SQUARE[0]]] } },
                { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [0, 0] } },
            ],
        }
        const zones = parseZoneFile('zonas.geojson', JSON.stringify(geojson))
        expect(zones).toHaveLength(1)
        expect(zones[0].name).toBe('Norte')
        expect(zones[0].ring).toEqual(SQUARE)
    })

    test('elige el lector por contenido aunque la extensión no ayude', () => {
        const kml = buildKml('x', [{ name: 'Z', geometry: { type: 'Polygon', ring: SQUARE } }])
        expect(parseZoneFile('archivo.txt', kml)).toHaveLength(1)
    })

    test('JSON inválido lanza', () => {
        expect(() => parseZoneFile('malo.json', '{no')).toThrow()
    })

    test('reduce los vértices al máximo conservando la forma', () => {
        const circle = Array.from({ length: 2000 }, (_, index) => {
            const angle = (2 * Math.PI * index) / 2000
            return [-63 + Math.cos(angle) * 0.01, -17 + Math.sin(angle) * 0.01] as [number, number]
        })
        const simplified = simplifyRing(circle, 500)
        expect(simplified.length).toBeLessThanOrEqual(500)
        expect(simplified.length).toBeGreaterThan(50)
    })
})

describe('exportar', () => {
    const geofence = {
        id: '1',
        name: 'Base',
        type: 'CIRCLE',
        radius: 100,
        version: 1,
        status: true,
        created_at: '',
        points: [{ latitude: -17.78, longitude: -63.18, sequence: 1 }],
    } as Geofence

    test('un círculo sale como polígono de 64 lados', () => {
        const zones = parseKmlPolygons(geofencesKml([geofence]).content)
        expect(zones).toHaveLength(1)
        expect(zones[0].ring).toHaveLength(64)
    })

    test('el recorrido lleva una línea por viaje y un punto por parada', () => {
        const events = [
            {
                type: 'trip',
                start_time: 'a',
                end_time: 'b',
                duration: '1h',
                data: {
                    distance_km: 2,
                    max_speed: 50,
                    points: [
                        { latitude: -17.78, longitude: -63.18 },
                        { latitude: -17.79, longitude: -63.17 },
                    ],
                },
            },
            { type: 'stop', start_time: 'b', end_time: 'c', duration: '5m', data: { latitude: -17.79, longitude: -63.17 } },
            { type: 'gap', start_time: 'c', end_time: 'd', duration: '1h', data: {} },
        ] as unknown as TimelineEvent[]
        const file = routeKml(events, 'ABC 123', '2026-11-30')
        expect(file.fileName).toBe('recorrido_ABC_123_2026-11-30.kml')
        expect(file.content.match(/<LineString>/g)).toHaveLength(1)
        expect(file.content.match(/<Point>/g)).toHaveLength(1)
    })
})
