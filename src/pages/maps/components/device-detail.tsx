import { formatDistance } from 'date-fns'
import { es } from 'date-fns/locale'
import { Battery, Clock, Gauge, Navigation, X, Zap, ZapOff } from 'lucide-react'
import type { ReactNode } from 'react'

import { CopyButton } from '@/components/common/copy-button'
import { AddressText } from '@/components/common/address-text'
import { LocationMenu } from '@/components/common/location-menu'
import { DeviceStatusBadge } from '@/components/common/device-row'
import { Button } from '@/components/ui/button'
import { useNow } from '@/hooks/use-now'
import { compassPoint } from '@/lib/compass'
import { cn } from '@/lib/utils'
import type { CategorizedDevice } from '@/types/categorized-device'

const BATTERY_OK = 50
const BATTERY_LOW = 20

export function batteryTone(level: number): string {
    if (level > BATTERY_OK) return 'text-green-600 dark:text-green-400'
    if (level > BATTERY_LOW) return 'text-amber-600 dark:text-amber-400'
    return 'text-red-600 dark:text-red-400'
}

export function Metric({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <div className='flex min-w-0 flex-col gap-0.5'>
            <dt className='flex items-center gap-1 text-xs text-muted-foreground'>
                {icon}
                {label}
            </dt>
            <dd className='truncate text-sm font-medium'>{children}</dd>
        </div>
    )
}

export function lastSeenDate(device: CategorizedDevice): Date {
    return new Date(device.last_seen ?? device.server_time ?? device.device_time)
}

interface DeviceDetailProps {
    device: CategorizedDevice
    onClose: () => void
}

export function DeviceDetail({ device, onClose }: DeviceDetailProps) {
    const now = useNow()
    const lastUpdate = lastSeenDate(device)
    const details = [device.make, device.model, device.color].filter(Boolean).join(' ')

    return (
        <div className='flex flex-col gap-3 p-3'>
            <div className='flex items-start gap-2'>
                <div className='min-w-0 flex-1'>
                    <div className='flex items-center gap-0.5'>
                        <span className='truncate font-semibold'>{device.placa || device.imei}</span>
                        <CopyButton value={device.placa || device.imei} label={device.placa ? 'placa' : 'IMEI'} />
                    </div>
                    {details && <p className='truncate text-xs text-muted-foreground'>{details}</p>}
                    <AddressText point={{ latitude: device.latitude, longitude: device.longitude }} className='line-clamp-2' />
                </div>
                <DeviceStatusBadge category={device.category} />
                <LocationMenu point={{ latitude: device.latitude, longitude: device.longitude }} label={device.placa || device.imei} />
                <Button variant='ghost' size='icon' className='size-7 shrink-0' aria-label='Cerrar detalle' onClick={onClose}>
                    <X />
                </Button>
            </div>

            <dl className='grid grid-cols-2 gap-x-4 gap-y-3'>
                <Metric icon={<Gauge className='size-3.5' />} label='Velocidad'>
                    {device.speed.toFixed(1)} <span className='text-xs font-normal text-muted-foreground'>km/h</span>
                </Metric>
                <Metric icon={<Battery className='size-3.5' />} label='Batería'>
                    <span className={batteryTone(device.battery)}>{device.battery}%</span>
                </Metric>
                <Metric icon={<Navigation className='size-3.5' />} label='Rumbo'>
                    {device.course}° {compassPoint(device.course)}
                </Metric>
                <Metric icon={device.ignition ? <Zap className='size-3.5' /> : <ZapOff className='size-3.5' />} label='Encendido'>
                    <span className={cn(device.ignition ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground')}>
                        {device.ignition ? 'Encendido' : 'Apagado'}
                    </span>
                </Metric>
            </dl>

            <p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                <Clock className='size-3.5 shrink-0' aria-hidden />
                <span className='truncate'>
                    {lastUpdate.toLocaleString()} · {formatDistance(lastUpdate, now, { addSuffix: true, locale: es })}
                </span>
            </p>
        </div>
    )
}
