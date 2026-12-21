import { EyeOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { VehicleTypeBadge } from '@/components/common/vehicle-type-icon'
import { useMapInstance } from '@/components/map/base-map'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatAgo } from '@/lib/format-ago'
import { hasValidPosition } from '@/lib/device-category'
import { toDeviceDto } from '@/lib/device-selection'
import { LEVEL_ICONS, LEVEL_LABELS, LEVEL_TONE, levelOf } from '@/lib/alarm-level'
import { cn } from '@/lib/utils'
import { useNow } from '@/hooks/use-now'
import { describeEvent } from '@/pages/alarm-events/components/event-row'
import { useDeviceStore } from '@/stores/device-store'
import { useFleetVehicleTypes } from '../lib/use-fleet-vehicle-types'
import type { AlarmEvent } from '@/types/alarm-events'
import type { CategorizedDevice } from '@/types/categorized-device'

const VISIBLE_ALERTS = 4
const FOCUS_ZOOM = 16

interface AlertStripProps {
    events: AlarmEvent[]
    devices: CategorizedDevice[]
    newIds: Set<string>
    onHide: () => void
}

/** Últimas alertas pendientes sobre el mapa; al tocar una se enfoca su vehículo. */
export function AlertStrip({ events, devices, newIds, onHide }: AlertStripProps) {
    const map = useMapInstance()
    const navigate = useNavigate()
    const now = useNow()
    const { typeOf } = useFleetVehicleTypes(true)
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)

    const focus = (event: AlarmEvent) => {
        const device = devices.find((candidate) => candidate.imei === event.imei)
        if (!device) return
        setSelectedDevice(toDeviceDto(device))
        if (map && hasValidPosition(device)) {
            map.flyTo({ center: [device.longitude, device.latitude], zoom: Math.max(map.getZoom(), FOCUS_ZOOM) })
        }
    }

    return (
        <section aria-label='Alertas recientes' className='absolute bottom-[4.75rem] left-4 right-48 z-[1000]'>
            <Card className='flex items-stretch gap-2 bg-background/95 p-2 shadow-xl backdrop-blur'>
                <ul className='flex min-w-0 flex-1 gap-2' aria-live='polite'>
                    {events.slice(0, VISIBLE_ALERTS).map((event) => {
                        const level = levelOf(event)
                        const Icon = LEVEL_ICONS[level]
                        const type = typeOf(event)
                        return (
                            <li key={event.id} className='min-w-0 flex-1'>
                                <button
                                    type='button'
                                    onClick={() => focus(event)}
                                    className={cn('flex h-full w-full flex-col gap-0.5 rounded-md border p-2 text-left text-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', newIds.has(event.id) && 'border-primary bg-primary/5')}
                                >
                                    <span className={`flex items-center gap-1.5 font-semibold ${LEVEL_TONE[level]}`}>
                                        <Icon className='size-3.5 shrink-0' aria-hidden />
                                        <span className='truncate'>{event.type_name}</span>
                                        <span className='sr-only'>({LEVEL_LABELS[level]})</span>
                                        {newIds.has(event.id) && <Badge className='ml-auto h-4 px-1.5 text-[10px]'>Nueva</Badge>}
                                    </span>
                                    <span className='flex items-center gap-1.5 truncate font-medium'>
                                        {type && <VehicleTypeBadge type={type} className='size-5' />}
                                        {event.placa || event.imei}
                                    </span>
                                    <span className='truncate text-muted-foreground'>{describeEvent(event)}</span>
                                    <span className='text-muted-foreground'>
                                        {formatAgo(event.occurred_at, now)}
                                    </span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
                <div className='flex shrink-0 flex-col justify-between gap-1'>
                    <Button variant='ghost' size='sm' className='h-7 px-2 text-xs' onClick={() => navigate('/alarm-events')}>
                        Ver todas ({events.length})
                    </Button>
                    <Button variant='ghost' size='sm' className='h-7 gap-1 px-2 text-xs' onClick={onHide}>
                        <EyeOff />
                        Ocultar
                    </Button>
                </div>
            </Card>
        </section>
    )
}
