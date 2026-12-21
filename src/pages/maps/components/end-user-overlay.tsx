import { Bell } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { usePendingAlerts } from '@/hooks/use-pending-alerts'
import { useVisibleAlerts } from '@/hooks/use-visible-alerts'
import { useDeviceStore } from '@/stores/device-store'
import { usePreferences } from '@/stores/preferences-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import { AlertRingsLayer } from './alert-rings-layer'
import { AlertStrip } from './alert-strip'
import { ConnectionBanner } from './connection-banner'
import { VehicleBar } from './vehicle-bar'
import { useNewAlertIds } from '../lib/use-new-alert-ids'

interface EndUserOverlayProps {
    devices: CategorizedDevice[]
    selectedDevice: CategorizedDevice | null
}

/** Capas flotantes del monitoreo a pantalla completa del cliente final. */
export function EndUserOverlay({ devices, selectedDevice }: EndUserOverlayProps) {
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)
    const alertStripHidden = usePreferences((state) => state.alertStripHidden)
    const setAlertStripHidden = usePreferences((state) => state.setAlertStripHidden)
    const { data: pending } = usePendingAlerts()
    const alerts = useVisibleAlerts(pending)
    const newAlertIds = useNewAlertIds(pending)

    return (
        <>
            <ConnectionBanner />
            <AlertRingsLayer events={alerts} devices={devices} />
            {selectedDevice && <VehicleBar device={selectedDevice} onClose={() => setSelectedDevice(null)} />}

            {alerts.length > 0 && !alertStripHidden && (
                <AlertStrip events={alerts} devices={devices} newIds={newAlertIds} onHide={() => setAlertStripHidden(true)} />
            )}

            {alerts.length > 0 && alertStripHidden && (
                <Button variant='secondary' size='sm' className='absolute bottom-4 left-4 z-[1000] rounded-full shadow-lg' onClick={() => setAlertStripHidden(false)}>
                    <Bell />
                    Mostrar alertas ({alerts.length})
                </Button>
            )}
        </>
    )
}
