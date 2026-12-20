import { describe, expect, test } from 'bun:test'

import type { NumberedPosition } from '@/types/positions'
import { filterByMotion } from './motion-filter'

const position = (order: number, speed: number): NumberedPosition => ({
    order,
    speed,
    latitude: 0,
    longitude: 0,
    server_time: '',
    device_time: '',
    course: 0,
    battery: 100,
    ignition: true,
    satellites: 8,
})

const positions = [position(1, 0), position(2, 30), position(3, 0), position(4, 12)]

describe('filterByMotion', () => {
    test('todas devuelve la misma lista', () => {
        expect(filterByMotion(positions, 'all')).toBe(positions)
    })

    test('en movimiento deja las que tienen velocidad', () => {
        expect(filterByMotion(positions, 'moving').map((item) => item.order)).toEqual([2, 4])
    })

    test('detenido deja las de velocidad cero', () => {
        expect(filterByMotion(positions, 'stopped').map((item) => item.order)).toEqual([1, 3])
    })
})
