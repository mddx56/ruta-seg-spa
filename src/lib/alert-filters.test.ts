import { describe, expect, test } from 'bun:test'

import { alertedImeis, countByType, withoutHiddenTypes } from '@/lib/alert-filters'

const event = (type_code: string, imei: string, level: 'info' | 'warning' | 'critical' | '' = 'warning') => ({ type_code, imei, level })

describe('withoutHiddenTypes', () => {
    const events = [event('SPEED_EXCEEDED', 'a'), event('GEOFENCE_EXIT', 'b')]

    test('sin tipos ocultos devuelve todo', () => {
        expect(withoutHiddenTypes(events, [])).toEqual(events)
    })

    test('quita solo los tipos ocultos', () => {
        expect(withoutHiddenTypes(events, ['GEOFENCE_EXIT'])).toEqual([events[0]])
    })
})

describe('countByType', () => {
    test('cuenta por código de tipo', () => {
        const counts = countByType([event('SPEED_EXCEEDED', 'a'), event('SPEED_EXCEEDED', 'b'), event('OUT_OF_SCHEDULE', 'a')])
        expect(counts).toEqual({ SPEED_EXCEEDED: 2, OUT_OF_SCHEDULE: 1 })
    })
})

describe('alertedImeis', () => {
    test('ignora las informativas y no repite vehículos', () => {
        const imeis = alertedImeis([event('SPEED_EXCEEDED', 'a', 'critical'), event('GEOFENCE_ENTER', 'a'), event('GEOFENCE_ENTER', 'b', 'info'), event('X', 'c', '')])
        expect([...imeis]).toEqual(['a'])
    })
})
