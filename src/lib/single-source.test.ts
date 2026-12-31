import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useLiveDevices } from '@/hooks/use-live-devices'
import { useRealtimeDevices } from '@/hooks/use-realtime-devices'
import { currentSpeed } from '@/lib/device-category'
import { formatAgo } from '@/lib/format-ago'
import { computeFleetStats } from '@/pages/dashboard/lib/fleet-stats'
import { useAuthStore } from '@/stores/auth-store'
import { useRealtimeStore } from '@/stores/realtime-store'
import type { CategorizedDevice } from '@/types/categorized-device'

const get = vi.hoisted(() => vi.fn(async () => ({ data: { data: [] } })))
vi.mock('@/services/api', () => ({ default: { get } }))

let opened = 0
let closed = 0

class FakeSocket {
    onopen = null
    onmessage = null
    onerror = null
    onclose = null
    constructor() {
        opened += 1
    }
    close() {
        closed += 1
    }
}

const device = (data: Partial<CategorizedDevice>) => ({ imei: '1', ...data }) as CategorizedDevice

beforeEach(() => {
    opened = 0
    closed = 0
    get.mockClear()
    vi.stubGlobal('WebSocket', FakeSocket)
    useAuthStore.setState({ token: 'token' })
    useRealtimeStore.getState().setInitialDevices([])
})

afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
})

describe('una sola conexión', () => {
    test('varios consumidores comparten el socket y se cierra con el último', () => {
        const first = renderHook(() => useRealtimeDevices())
        const second = renderHook(() => useRealtimeDevices())
        expect(opened).toBe(1)

        first.unmount()
        expect(closed).toBe(0)

        second.unmount()
        expect(closed).toBe(1)
    })
})

describe('carga inicial', () => {
    test('pide los equipos sin esperar a que abra el socket', () => {
        renderHook(() => useRealtimeDevices())

        expect(get).toHaveBeenCalledTimes(1)
    })
})

describe('equipo que nunca reportó', () => {
    test('la fecha en cero de la API no se muestra como hace miles de años', () => {
        expect(formatAgo('0001-01-01T00:00:00Z')).toBe('sin datos')
    })
})

describe('una sola copia de los equipos', () => {
    test('useLiveDevices lee del store', () => {
        useRealtimeStore.getState().setInitialDevices([device({ category: 'live' })])

        const { result } = renderHook(() => useLiveDevices())

        expect(result.current.get('1')?.category).toBe('live')
    })
})

describe('velocidad', () => {
    test('solo un equipo en movimiento tiene velocidad', () => {
        expect(currentSpeed(device({ category: 'live', speed: 40 }))).toBe(40)
        expect(currentSpeed(device({ category: 'parked', speed: 40 }))).toBe(0)
    })

    test('el dashboard cuenta como parado al detenido con velocidad guardada', () => {
        const stats = computeFleetStats([device({ category: 'parked', speed: 40 })], Date.now())

        expect(stats.bySpeed.find((bucket) => bucket.range === 'Parado')?.count).toBe(1)
    })
})
