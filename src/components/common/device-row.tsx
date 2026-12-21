import { memo, type ReactNode } from 'react'
import { Gauge, Power, Radio, WifiOff } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CATEGORY_LABELS, type DeviceCategory } from '@/lib/device-category'
import { cn } from '@/lib/utils'
import type { CategorizedDevice } from '@/types/categorized-device'

const CATEGORY_ICONS = {
    live: Gauge,
    idling: Radio,
    parked: Power,
    offline: WifiOff,
} as const satisfies Record<DeviceCategory, typeof Gauge>

const CATEGORY_TONE: Record<DeviceCategory, string> = {
    live: 'text-green-600 dark:text-green-400',
    idling: 'text-blue-600 dark:text-blue-400',
    parked: 'text-red-600 dark:text-red-400',
    offline: 'text-muted-foreground',
}

export function DeviceStatusIcon({ category }: { category: DeviceCategory }) {
    const Icon = CATEGORY_ICONS[category]
    return <Icon className={cn('size-4 shrink-0', CATEGORY_TONE[category])} aria-hidden />
}

export function DeviceStatusBadge({ category }: { category: DeviceCategory }) {
    return (
        <Badge variant='outline' className={cn('px-1.5 py-0 font-medium', CATEGORY_TONE[category])}>
            {CATEGORY_LABELS[category]}
        </Badge>
    )
}

interface DeviceRowProps {
    device: CategorizedDevice
    selected?: boolean
    /** Icono del tipo de vehículo; reemplaza al icono de estado al inicio de la fila. */
    typeIcon?: ReactNode
    onSelect: (device: CategorizedDevice) => void
}

export const DeviceRow = memo(function DeviceRow({ device, selected = false, typeIcon, onSelect }: DeviceRowProps) {
    const details = [device.make, device.model, device.color].filter(Boolean).join(' ')

    return (
        <Button
            variant={selected ? 'outline' : 'ghost'}
            aria-pressed={selected}
            onClick={() => onSelect(device)}
            className={cn('h-auto w-full justify-start gap-3 whitespace-normal px-2 py-2 text-left font-normal', selected && 'border-primary bg-primary/5')}
        >
            {typeIcon ?? <DeviceStatusIcon category={device.category} />}
            <span className='flex min-w-0 flex-col gap-0.5'>
                <span className='truncate text-sm font-medium'>{device.placa || device.imei}</span>
                {details && <span className='truncate text-xs text-muted-foreground'>{details}</span>}
                <span className='flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground'>
                    <DeviceStatusBadge category={device.category} />
                    {device.category !== 'offline' && <span>{device.speed} km/h</span>}
                    {device.battery > 0 && <span>{device.battery}%</span>}
                </span>
            </span>
        </Button>
    )
})
