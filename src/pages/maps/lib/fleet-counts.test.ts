import { describe, expect, test } from 'bun:test'

import type { DeviceCategory } from '@/lib/device-category'
import type { CategorizedDevice } from '@/types/categorized-device'
import { countByTab } from './fleet-counts'

const device = (category: DeviceCategory) => ({ category }) as CategorizedDevice

describe('countByTab', () => {
    test('flota vacía cuenta cero en todas las pestañas', () => {
        expect(countByTab([])).toEqual({ all: 0, live: 0, idling: 0, parked: 0 })
    })

    test('cuenta cada categoría y el total', () => {
        const counts = countByTab([device('live'), device('live'), device('idling'), device('parked')])
        expect(counts).toEqual({ all: 4, live: 2, idling: 1, parked: 1 })
    })

    test('los sin conexión se suman a apagados', () => {
        const counts = countByTab([device('parked'), device('offline'), device('offline')])
        expect(counts.parked).toBe(3)
        expect(counts.all).toBe(3)
    })
})
