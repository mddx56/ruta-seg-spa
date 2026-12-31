import { describe, expect, test } from 'vitest'

import { glideFrame, glidingMoves, type LngLat } from './glide'

const collection = (points: Record<string, LngLat>): GeoJSON.FeatureCollection<GeoJSON.Point> => ({
    type: 'FeatureCollection',
    features: Object.entries(points).map(([imei, coordinates]) => ({ type: 'Feature', properties: { imei }, geometry: { type: 'Point', coordinates } })),
})

describe('glide', () => {
    const drawn = new Map<string, LngLat>([['cerca', [0, 0]], ['lejos', [0, 0]], ['quieto', [1, 1]]])
    const target = collection({ cerca: [0.002, 0.004], lejos: [1, 1], quieto: [1, 1], nuevo: [2, 2] })

    test('solo desliza los que se movieron poco', () => {
        expect([...glidingMoves(drawn, target).keys()]).toEqual(['cerca'])
    })

    test('interpola sin alterar el resto ni el destino', () => {
        const moves = glidingMoves(drawn, target)
        const half = glideFrame(target, moves, 0.5).features.map((feature) => feature.geometry.coordinates)
        expect(half).toEqual([[0.001, 0.002], [1, 1], [1, 1], [2, 2]])
        expect(glideFrame(target, moves, 1).features[0].geometry.coordinates).toEqual([0.002, 0.004])
    })
})
