import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useVisibleAlerts } from '@/hooks/use-visible-alerts'
import { getNotificationPreferences, updateNotificationPreferences } from '@/services/notification-center-service'
import type { AlarmEvent } from '@/types/alarm-events'
import { AlarmTypeFlyout } from './alarm-type-flyout'

vi.mock('@/services/notification-center-service')

const preference = (code: string, name: string, enabled: boolean, mandatory = false) =>
    ({ notification_type_id: `id-${code}`, code, name, level: 'warning' as const, enabled, mandatory })

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
)

beforeEach(() => {
    vi.mocked(getNotificationPreferences).mockResolvedValue([
        preference('MOVING_WHILE_OFF', 'Vehículo en movimiento y apagado', true),
        preference('GEOFENCE_EXIT', 'Salida de geocerca', false),
        preference('POWER_DISCONNECTED', 'Batería desconectada', true, true),
    ])
    vi.mocked(updateNotificationPreferences).mockResolvedValue([])
})

afterEach(cleanup)

describe('AlarmTypeFlyout', () => {
    test('apagar una alarma la apaga en el servidor', async () => {
        render(<AlarmTypeFlyout pending={[]} />, { wrapper })

        fireEvent.click(await screen.findByRole('switch', { name: 'Recibir: Vehículo en movimiento y apagado' }))

        await waitFor(() =>
            expect(updateNotificationPreferences).toHaveBeenCalledWith([{ notification_type_id: 'id-MOVING_WHILE_OFF', enabled: false }]),
        )
    })

    test('muestra el estado del servidor y bloquea las obligatorias', async () => {
        render(<AlarmTypeFlyout pending={[]} />, { wrapper })

        const off = await screen.findByRole('switch', { name: 'Recibir: Salida de geocerca' })
        expect(off.getAttribute('aria-checked')).toBe('false')
        expect((screen.getByRole('switch', { name: 'Recibir: Batería desconectada' }) as HTMLButtonElement).disabled).toBe(true)
    })
})

describe('useVisibleAlerts', () => {
    test('el mapa oculta lo que está apagado en el servidor', async () => {
        const events = [{ type_code: 'GEOFENCE_EXIT' }, { type_code: 'SPEED_EXCEEDED' }] as AlarmEvent[]
        const { result } = renderHook(() => useVisibleAlerts(events), { wrapper })

        await waitFor(() => expect(result.current).toEqual([events[1]]))
    })
})
