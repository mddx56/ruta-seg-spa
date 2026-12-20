import { describe, expect, test } from 'bun:test'

import { countInside, geofenceContains } from '@/lib/geofence-contains'

const square = {
    geometry: {
        type: 'Polygon' as const,
        coordinates: [
            [
                [-63.2, -17.8],
                [-63.1, -17.8],
                [-63.1, -17.7],
                [-63.2, -17.7],
                [-63.2, -17.8],
            ],
        ],
    },
}

describe('geofenceContains', () => {
    test('un punto dentro del polígono está dentro', () => {
        expect(geofenceContains(square, -63.15, -17.75)).toBe(true)
    })

    test('un punto fuera del polígono no está dentro', () => {
        expect(geofenceContains(square, -63.3, -17.75)).toBe(false)
        expect(geofenceContains(square, -63.15, -17.6)).toBe(false)
    })

    test('sin geometría nada está dentro', () => {
        expect(geofenceContains({}, -63.15, -17.75)).toBe(false)
    })
})

describe('countInside', () => {
    test('cuenta solo los vehículos dentro', () => {
        const devices = [
            { latitude: -17.75, longitude: -63.15 },
            { latitude: -17.71, longitude: -63.11 },
            { latitude: -17.5, longitude: -63.0 },
        ]
        expect(countInside(square, devices)).toBe(2)
    })
})
