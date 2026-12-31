import { format } from 'date-fns'
import { Battery, Clock, Gauge, MapPin, Navigation } from 'lucide-react'
import type { ReactNode } from 'react'

import { AddressText } from '@/components/common/address-text'
import { CopyButton } from '@/components/common/copy-button'
import { DeviceStatusBadge } from '@/components/common/device-row'
import { VehicleTypeBadge } from '@/components/common/vehicle-type-icon'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useNow } from '@/hooks/use-now'
import { compassPoint } from '@/lib/compass'
import { formatAgo, wasSeen } from '@/lib/format-ago'
import { lastSeenDate } from '@/lib/last-seen'
import { cn } from '@/lib/utils'
import { useFleetVehicleTypes } from '../lib/use-fleet-vehicle-types'
import { batteryTone } from './device-detail'
import { VehicleActions, vehicleTitle, type VehicleBarViewProps } from './vehicle-bar-parts'
import { currentSpeed } from '@/lib/device-category'

interface CellProps {
    icon?: ReactNode
    label?: string
    className?: string
    children: ReactNode
}

/** Celda de la franja: icono, etiqueta y valor centrados. */
function Cell({ icon, label, className, children }: CellProps) {
    return (
        <>
            <Separator orientation='vertical' className='h-10 self-center' />
            <div className={cn('flex shrink-0 flex-col items-center justify-center gap-0.5 px-3 text-center', className)}>
                {icon && <span className='text-primary [&_svg]:size-4'>{icon}</span>}
                {label && <span className='text-xs text-muted-foreground'>{label}</span>}
                <span className='text-sm font-medium tabular-nums'>{children}</span>
            </div>
        </>
    )
}

/** Presentación extendida: la franja de la plantilla, una sola fila con celdas separadas. */
export function VehicleBarExpanded(props: VehicleBarViewProps) {
    const { device } = props
    const now = useNow()
    const type = useFleetVehicleTypes(true).typeOf(device)
    const title = vehicleTitle(device)
    const name = [device.make, device.model].filter(Boolean).join(' ') || type.name
    const seen = lastSeenDate(device)

    return (
        <Card className='absolute left-1/2 top-4 z-[1000] w-[calc(100%-11rem)] -translate-x-1/2 flex flex-row items-center gap-0 bg-background/95 px-4 py-3 shadow-xl backdrop-blur animate-in fade-in slide-in-from-top-2'>
            <div className='flex shrink-0 items-center gap-3 pr-3'>
                <VehicleTypeBadge type={type} className='size-10' />
                <div className='min-w-0'>
                    <p className='truncate text-sm font-medium leading-none'>{name}</p>
                    <div className='mt-1.5 flex items-center gap-1'>
                        <Badge variant='outline' className='tabular-nums'>
                            {title}
                        </Badge>
                        <CopyButton value={title} label={device.placa ? 'placa' : 'IMEI'} />
                    </div>
                </div>
            </div>

            <Cell>
                <DeviceStatusBadge category={device.category} />
            </Cell>
            <Cell icon={<Gauge />} label='Velocidad'>
                {currentSpeed(device).toFixed(1)} km/h
            </Cell>
            <Cell icon={<Battery />} label='Batería' className={batteryTone(device.battery)}>
                {device.battery}%
            </Cell>
            <Cell icon={<Navigation />} label='Rumbo'>
                {device.course}° ({compassPoint(device.course)})
            </Cell>
            <Cell icon={<Clock />} label='Último envío'>
                {wasSeen(seen) ? format(seen, 'dd/MM/yyyy · HH:mm') : '—'}
                <span className='block text-xs font-normal text-primary'>{formatAgo(seen, now)}</span>
            </Cell>
            <Cell icon={<MapPin />} label='Dirección' className='min-w-0 flex-1 shrink basis-40 items-start text-left'>
                <AddressText point={{ latitude: device.latitude, longitude: device.longitude }} className='line-clamp-2 min-w-0 break-words text-sm' />
            </Cell>

            <Separator orientation='vertical' className='h-10 self-center' />
            <div className='shrink-0 pl-3'>
                <VehicleActions {...props} stacked />
            </div>
        </Card>
    )
}
