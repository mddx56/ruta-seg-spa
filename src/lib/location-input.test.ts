import { describe, expect, test } from 'bun:test'

import { circlePolygon } from './geo-circle'
import { isAddressQuery, LOCATION_MESSAGES, resolveLocationInput } from './location-input'

const failingResolver = async () => {
    throw new Error('sin red')
}

describe('resolveLocationInput', () => {
    test('coordenadas directas no llaman al resolvedor', async () => {
        let calls = 0
        const result = await resolveLocationInput('-17.78629, -63.18117', async (url) => {
            calls += 1
            return url
        })
        expect(result.status).toBe('ok')
        expect(calls).toBe(0)
    })

    test('un enlace corto se sigue y se lee el resultado', async () => {
        const result = await resolveLocationInput(
            'https://maps.app.goo.gl/AbCdEf123',
            async () => 'https://www.google.com/maps/@-17.78629,-63.18117,15z',
        )
        expect(result.status).toBe('ok')
        if (result.status === 'ok') expect(result.point.latitude).toBeCloseTo(-17.78629, 4)
    })

    test('si el enlace corto termina sin coordenadas, lo dice', async () => {
        const result = await resolveLocationInput(
            'https://maps.app.goo.gl/AbCdEf123',
            async () => 'https://www.google.com/maps/place/Plaza',
        )
        expect(result).toEqual({ status: 'error', message: LOCATION_MESSAGES.noCoordinates })
    })

    test('si el resolvedor falla, da un mensaje claro', async () => {
        const result = await resolveLocationInput('https://maps.app.goo.gl/AbCdEf123', failingResolver)
        expect(result).toEqual({ status: 'error', message: LOCATION_MESSAGES.resolveFailed })
    })

    test('texto vacío y texto inválido', async () => {
        expect((await resolveLocationInput('', failingResolver)).status).toBe('error')
        expect(await resolveLocationInput('hola', failingResolver)).toEqual({ status: 'error', message: LOCATION_MESSAGES.invalid })
    })
})

describe('circlePolygon', () => {
    const center: [number, number] = [-63.18117, -17.78629]
    const radius = 100

    function haversineMeters(a: [number, number], b: [number, number]): number {
        const toRadians = (degrees: number) => (degrees * Math.PI) / 180
        const deltaLatitude = toRadians(b[1] - a[1])
        const deltaLongitude = toRadians(b[0] - a[0])
        const h =
            Math.sin(deltaLatitude / 2) ** 2 +
            Math.cos(toRadians(a[1])) * Math.cos(toRadians(b[1])) * Math.sin(deltaLongitude / 2) ** 2
        return 2 * 6371008.8 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
    }

    test('es un anillo cerrado con 64 vértices más el cierre', () => {
        const ring = circlePolygon(center, radius).coordinates[0]
        expect(ring.length).toBe(65)
        expect(ring[0]).toEqual(ring[ring.length - 1])
    })

    test('todos los vértices están a la distancia pedida', () => {
        for (const vertex of circlePolygon(center, radius).coordinates[0]) {
            expect(haversineMeters(center, vertex as [number, number])).toBeCloseTo(radius, 0)
        }
    })
})

describe('isAddressQuery', () => {
    test('texto libre se busca como dirección', () => {
        expect(isAddressQuery('Av. Cañoto 123')).toBe(true)
        expect(isAddressQuery('Mercado Los Pozos')).toBe(true)
    })

    test('coordenadas y enlaces no son direcciones', () => {
        expect(isAddressQuery('-17.78629, -63.18117')).toBe(false)
        expect(isAddressQuery('https://maps.app.goo.gl/AbCdEf')).toBe(false)
        expect(isAddressQuery('https://www.google.com/maps/@-17.78,-63.18,15z')).toBe(false)
    })

    test('muy corto o vacío no se busca', () => {
        expect(isAddressQuery('')).toBe(false)
        expect(isAddressQuery('ab')).toBe(false)
    })
})
