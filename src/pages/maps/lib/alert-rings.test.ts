import { describe, expect, test } from 'bun:test'

import type { AlarmEvent } from '@/types/alarm-events'
import type { CategorizedDevice } from '@/types/categorized-device'
import { toRingCollection } from './alert-rings'

const event = (imei: string, level: AlarmEvent['level']) => ({ imei, level }) as AlarmEvent
const device = (imei: string, latitude: number, longitude: number) => ({ imei, latitude, longitude }) as CategorizedDevice

describe('toRingCollection', () => {
    test('un anillo por vehículo con el nivel más grave', () => {
        const collection = toRingCollection(
            [event('A', 'info'), event('A', 'critical'), event('B', 'warning')],
            [device('A', -17.7, -63.1), device('B', -17.8, -63.2), device('C', -17.9, -63.3)],
        )
        expect(collection.features.map((feature) => feature.properties)).toEqual([
            { imei: 'A', level: 'critical' },
            { imei: 'B', level: 'warning' },
        ])
    })

    test('sin posición válida no hay anillo', () => {
        expect(toRingCollection([event('A', 'info')], [device('A', 0, 0)]).features).toHaveLength(0)
    })
})
