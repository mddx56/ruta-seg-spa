import { useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import { AppHeader } from '@/components/app-header'
import { Layout, LayoutBody } from '@/components/custom/layout'
import { useNow } from '@/hooks/use-now'
import { useRealtimeDevices } from '@/hooks/use-realtime-devices'
import { toDeviceTab, type DeviceTab } from '@/lib/device-category'
import { toDeviceDto } from '@/lib/device-selection'
import { dashboardService } from '@/services/dashboard-service'
import { useDeviceStore } from '@/stores/device-store'
import { useFleetFilterStore } from '@/stores/fleet-filter-store'
import { useRealtimeStore } from '@/stores/realtime-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import { ActivitySection } from './components/activity-section'
import { AdminOverview } from './components/admin-overview'
import { AttentionList } from './components/attention-list'
import { FleetKpis } from './components/fleet-kpis'
import { FleetStatusChart } from './components/fleet-status-chart'
import { SpeedChart } from './components/speed-chart'
import { computeFleetStats } from './lib/fleet-stats'

const NOW_REFRESH_MS = 60_000

export default function Dashboard() {
    const navigate = useNavigate()
    useRealtimeDevices()

    const devices = useRealtimeStore((state) => state.all)
    const isLoading = useRealtimeStore((state) => state.isLoading)
    const setTab = useFleetFilterStore((state) => state.setTab)
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)
    const now = useNow(NOW_REFRESH_MS)

    const stats = useMemo(() => computeFleetStats(devices, now), [devices, now])

    const { data: adminStats, isLoading: adminLoading } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: () => dashboardService.getStats(),
        select: (response) => response.data,
        retry: false,
    })

    const openMap = useCallback(
        (tab: DeviceTab) => {
            setTab(toDeviceTab(tab))
            navigate('/maps')
        },
        [navigate, setTab],
    )

    const openDevice = useCallback(
        (device: CategorizedDevice) => {
            setTab('all')
            setSelectedDevice(toDeviceDto(device))
            navigate('/maps')
        },
        [navigate, setSelectedDevice, setTab],
    )

    return (
        <Layout>
            <AppHeader />

            <LayoutBody className='space-y-4'>
                <div>
                    <h1 className='text-2xl font-bold tracking-tight md:text-3xl'>Dashboard</h1>
                    <p className='text-muted-foreground'>Estado de la flota en tiempo real</p>
                </div>

                <FleetKpis stats={stats} loading={isLoading && devices.length === 0} />

                <div className='grid gap-4 lg:grid-cols-3'>
                    <FleetStatusChart stats={stats} onSelectTab={openMap} />
                    <SpeedChart stats={stats} />
                    <AttentionList items={stats.attention} onSelect={openDevice} />
                </div>

                {adminStats && <ActivitySection />}

                {(adminLoading || adminStats) && <AdminOverview stats={adminStats} loading={adminLoading} />}
            </LayoutBody>
        </Layout>
    )
}
