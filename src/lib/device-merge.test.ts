import { describe, expect, test } from 'vitest'

import type { CategorizedDevice } from '@/types/categorized-device'
import { mergeDevice } from './device-merge'

const at = (second: number) => new Date(Date.UTC(2026, 0, 1, 12, 0, second)).toISOString()
const device = (data: Partial<CategorizedDevice>) => ({ imei: '1', ...data }) as CategorizedDevice

describe('mergeDevice', () => {
    test('sin dato previo queda el que llega', () => {
        expect(mergeDevice(undefined, device({ category: 'live' })).category).toBe('live')
    })

    test('descarta un cálculo más viejo', () => {
        const current = device({ category: 'idling', computed_at: at(20), server_time: at(1) })
        const stale = device({ category: 'parked', computed_at: at(10), server_time: at(1) })
        expect(mergeDevice(current, stale)).toBe(current)
    })

    test('un cálculo más nuevo cambia el estado sin mover la ubicación hacia atrás', () => {
        const current = device({ category: 'live', latitude: 2, computed_at: at(10), server_time: at(10) })
        const newer = device({ category: 'idling', latitude: 1, computed_at: at(20), server_time: at(5) })
        const merged = mergeDevice(current, newer)
        expect(merged.category).toBe('idling')
        expect(merged.latitude).toBe(2)
        expect(merged.server_time).toBe(at(10))
    })

    test('sin computed_at compara server_time', () => {
        const current = device({ speed: 10, server_time: at(10) })
        expect(mergeDevice(current, device({ speed: 1, server_time: at(5) }))).toBe(current)
        expect(mergeDevice(current, device({ speed: 30, server_time: at(15) })).speed).toBe(30)
    })

    test('conserva lo que el evento no trae', () => {
        const current = device({ placa: 'ABC', ignition: true, last_seen: at(1), server_time: at(1) })
        const merged = mergeDevice(current, device({ server_time: at(2) }))
        expect(merged).toMatchObject({ placa: 'ABC', ignition: true, last_seen: at(1) })
    })
})
