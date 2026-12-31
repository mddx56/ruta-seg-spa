import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { expect, test, vi } from 'vitest'

import { getNotificationPreferences } from '@/services/notification-center-service'
import { useRealtimeStore } from '@/stores/realtime-store'
import { FleetStats } from './fleet-stats'

vi.mock('@/services/notification-center-service')
vi.mock('@/hooks/use-pending-alerts', () => ({
    usePendingAlerts: () => ({ data: [{ id: '1', imei: 'a', type_code: 'GEOFENCE_EXIT', level: 'warning' }] }),
}))

const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>

test('una alarma apagada no cuenta el vehículo como alertado', async () => {
    vi.mocked(getNotificationPreferences).mockResolvedValue([
        { notification_type_id: '1', code: 'GEOFENCE_EXIT', name: 'Salida de geocerca', level: 'warning', enabled: false, mandatory: false },
    ])
    useRealtimeStore.setState({ all: [{ imei: 'a' }] as never })

    render(<FleetStats />, { wrapper })

    expect(await screen.findByRole('button', { name: 'Alerta: 0' })).toBeTruthy()
})
