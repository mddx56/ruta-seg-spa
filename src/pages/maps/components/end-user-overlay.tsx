import { Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { useDeviceStore } from '@/stores/device-store'
import type { CategorizedDevice } from '@/types/categorized-device'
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

    return (
        <>
            {selectedDevice && <VehicleBar device={selectedDevice} onClose={() => setSelectedDevice(null)} />}

            <div className='absolute bottom-4 left-4 right-20 z-[1000] flex items-end justify-between gap-3'>
                <div className='flex items-center gap-2'>
                    <LiveBadge />
                    <Button variant='secondary' size='sm' className='shadow-lg' onClick={() => navigate('/history')}>
                        <Clock />
                        Historial
                    </Button>
                </div>
                <FleetSummary devices={devices} />
            </div>
        </>
    )
}
