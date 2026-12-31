import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useRealtimeDevices } from '@/hooks/use-realtime-devices'
import { mergeDevice } from '@/lib/device-merge'
import { realtimeService } from '@/services/realtime-service'
import { useAuthStore } from '@/stores/auth-store'
import { useDeviceStore } from '@/stores/device-store'
import { useFleetFilterStore } from '@/stores/fleet-filter-store'
import { useRealtimeStore } from '@/stores/realtime-store'
import type { CategorizedDevice } from '@/types/categorized-device'

const requests = vi.hoisted(() => [] as Array<{ url: string; timeout?: number }>)

vi.mock('@/services/api', () => ({
    default: {
        get: async (url: string, config?: { timeout?: number }) => {
            requests.push({ url, timeout: config?.timeout })
            return { data: { data: [] } }
        },
    },
}))

const sockets: FakeSocket[] = []

class FakeSocket {
    onopen: (() => void) | null = null
    onmessage: ((event: { data: string }) => void) | null = null
    onerror: (() => void) | null = null
    onclose: (() => void) | null = null
    constructor() {
        sockets.push(this)
    }
    close() {}
}

const device = (data: Partial<CategorizedDevice>) => ({ imei: '1', ...data }) as CategorizedDevice
const frame = (imei: string) =>
    JSON.stringify({ event: 'DEVICE_UPDATED', data: { imei, category: 'live', computed_at: new Date().toISOString() } })

beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('WebSocket', FakeSocket)
    useRealtimeStore.getState().setInitialDevices([])
    useAuthStore.setState({ token: 'token' })
})

afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
})

async function receive(data: string) {
    renderHook(() => useRealtimeDevices())
    await act(async () => {
        sockets.at(-1)!.onmessage!({ data })
        await vi.advanceTimersByTimeAsync(300)
    })
    return Object.keys(useRealtimeStore.getState().devicesMap).sort()
}

describe('mensajes en vivo', () => {
    test('control: un mensaje solo se aplica', async () => {
        expect(await receive(frame('1'))).toEqual(['1'])
    })

    test('varios mensajes en un mismo envío se aplican todos', async () => {
        expect(await receive(`${frame('1')}\n${frame('2')}`)).toEqual(['1', '2'])
    })
})

describe('reloj del servidor', () => {
    test('si retrocede una hora, el dato nuevo no se descarta', () => {
        const current = device({ category: 'live', latitude: 1, computed_at: '2026-01-01T12:00:00Z', server_time: '2026-01-01T12:00:00Z' })
        const incoming = device({ category: 'parked', latitude: 2, computed_at: '2026-01-01T11:00:00Z', server_time: '2026-01-01T11:00:00Z' })

        expect(mergeDevice(current, incoming)).toMatchObject({ category: 'parked', latitude: 2 })
    })
})

describe('consulta de equipos', () => {
    test('tiene tiempo límite', async () => {
        await realtimeService.getCategorizedDevices()

        expect(requests.at(-1)!.timeout).toBeGreaterThan(0)
    })
})

describe('cierre de sesión', () => {
    test('no deja los equipos de la cuenta anterior', () => {
        useAuthStore.setState({ isAuthenticated: true })
        useRealtimeStore.getState().setInitialDevices([device({ imei: '9' })])
        useDeviceStore.getState().setSelectedDevice({ imei: '9' } as never)
        useFleetFilterStore.getState().toggleChecked('9')
        useFleetFilterStore.getState().setOnlyChecked(true)

        useAuthStore.getState().logout()

        expect(useRealtimeStore.getState().all).toEqual([])
        expect(useDeviceStore.getState().selectedDevice).toBeNull()
        expect(useFleetFilterStore.getState().checked.size).toBe(0)
        expect(useFleetFilterStore.getState().onlyChecked).toBe(false)
    })
})

describe('datos del vehículo', () => {
    test('la carga completa la placa aunque el evento en vivo llegó antes', () => {
        useRealtimeStore.getState().setInitialDevices([])
        useRealtimeStore.getState().applySocketUpdates([
            { ...device({ imei: '7', category: 'live', computed_at: '2026-01-01T12:00:01Z' }), server_time: '2026-01-01T12:00:01Z' },
        ])

        useRealtimeStore.getState().setInitialDevices([
            device({ imei: '7', placa: 'ABC-123', category: 'parked', computed_at: '2026-01-01T12:00:00Z' }),
        ])

        expect(useRealtimeStore.getState().devicesMap['7']).toMatchObject({ placa: 'ABC-123', category: 'live' })
    })
})
