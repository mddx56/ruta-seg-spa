import { formatDistance } from 'date-fns'
import { es } from 'date-fns/locale'
import { Battery, Clock, Gauge, Navigation, X, Zap, ZapOff } from 'lucide-react'

import { AddressText } from '@/components/common/address-text'
import { CopyButton } from '@/components/common/copy-button'
import { DeviceStatusBadge } from '@/components/common/device-row'
import { LocationMenu } from '@/components/common/location-menu'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useNow } from '@/hooks/use-now'
import { compassPoint } from '@/lib/compass'
import { cn } from '@/lib/utils'
import type { CategorizedDevice } from '@/types/categorized-device'
import { batteryTone, lastSeenDate, Metric } from './device-detail'

interface VehicleBarProps {
    device: CategorizedDevice
    onClose: () => void
}

export function VehicleBar({ device, onClose }: VehicleBarProps) {
    const now = useNow()
    const point = { latitude: device.latitude, longitude: device.longitude }
    const title = device.placa || device.imei
    const details = [device.make, device.model, device.color].filter(Boolean).join(' ')

    return (
        <Card className='absolute left-4 right-48 top-4 z-[1000] flex flex-wrap items-center gap-x-6 gap-y-3 bg-background/95 px-4 py-3 shadow-xl backdrop-blur animate-in fade-in slide-in-from-top-2'>
            <div className='flex min-w-0 flex-col gap-0.5'>
                <div className='flex items-center gap-1'>
                    <span className='truncate font-semibold'>{title}</span>
                    <CopyButton value={title} label={device.placa ? 'placa' : 'IMEI'} />
                    <DeviceStatusBadge category={device.category} />
                </div>
                {details && <span className='truncate text-xs text-muted-foreground'>{details}</span>}
            </div>

            <dl className='flex flex-wrap items-center gap-x-6 gap-y-2'>
                <Metric icon={<Gauge className='size-3.5' />} label='Velocidad'>
                    {device.speed.toFixed(1)} <span className='text-xs font-normal text-muted-foreground'>km/h</span>
                </Metric>
                <Metric icon={<Battery className='size-3.5' />} label='Batería'>
                    <span className={cn('flex flex-col gap-1', batteryTone(device.battery))}>
                        {device.battery}%
                        <span className='block h-1 w-10 overflow-hidden rounded-full bg-muted'>
                            <span className='block h-full bg-current' style={{ width: `${device.battery}%` }} />
                        </span>
                    </span>
                </Metric>
                <Metric icon={<Navigation className='size-3.5' />} label='Rumbo'>
                    {device.course}° {compassPoint(device.course)}
                </Metric>
                <Metric icon={device.ignition ? <Zap className='size-3.5' /> : <ZapOff className='size-3.5' />} label='Encendido'>
                    <span className={cn(!device.ignition && 'text-muted-foreground')}>{device.ignition ? 'Encendido' : 'Apagado'}</span>
                </Metric>
                <Metric icon={<Clock className='size-3.5' />} label='Último envío'>
                    {formatDistance(lastSeenDate(device), now, { addSuffix: true, locale: es })}
                </Metric>
            </dl>

            <AddressText point={point} className='line-clamp-2 min-w-48 flex-1 text-sm' />

            <div className='ml-auto flex items-center'>
                <LocationMenu point={point} label={title} />
                <Button variant='ghost' size='icon' className='size-7' aria-label='Cerrar detalle' onClick={onClose}>
                    <X />
                </Button>
            </div>
        </Card>
    )
}
