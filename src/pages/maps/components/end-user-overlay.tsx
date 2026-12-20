import { Bell, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { usePendingAlerts } from '@/hooks/use-pending-alerts'
import { useDeviceStore } from '@/stores/device-store'
import { usePreferences } from '@/stores/preferences-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import { AlertRingsLayer } from './alert-rings-layer'
import { AlertStrip } from './alert-strip'
import { FleetSummary } from './fleet-summary'
import { LiveBadge } from './live-badge'
import { VehicleBar } from './vehicle-bar'

interface EndUserOverlayProps {
    devices: CategorizedDevice[]
    selectedDevice: CategorizedDevice | null
}

/** Capas flotantes del monitoreo a pantalla completa del cliente final. */
export function EndUserOverlay({ devices, selectedDevice }: EndUserOverlayProps) {
    const navigate = useNavigate()
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)
    const alertStripHidden = usePreferences((state) => state.alertStripHidden)
    const setAlertStripHidden = usePreferences((state) => state.setAlertStripHidden)
    const { data: alerts = [] } = usePendingAlerts()

    return (
        <>
            <AlertRingsLayer events={alerts} devices={devices} />
            {selectedDevice && <VehicleBar device={selectedDevice} onClose={() => setSelectedDevice(null)} />}

            {alerts.length > 0 && !alertStripHidden && (
                <AlertStrip events={alerts} devices={devices} onHide={() => setAlertStripHidden(true)} />
            )}

            <div className='absolute bottom-4 left-4 right-20 z-[1000] flex items-end justify-between gap-3'>
                <div className='flex items-center gap-2'>
                    <LiveBadge />
                    <Button variant='secondary' size='sm' className='shadow-lg' onClick={() => navigate('/history')}>
                        <Clock />
                        Historial
                    </Button>
                    {alerts.length > 0 && alertStripHidden && (
                        <Button variant='secondary' size='sm' className='shadow-lg' onClick={() => setAlertStripHidden(false)}>
                            <Bell />
                            Mostrar alertas ({alerts.length})
                        </Button>
                    )}
                </div>
                <FleetSummary devices={devices} />
            </div>
        </>
    )
}
