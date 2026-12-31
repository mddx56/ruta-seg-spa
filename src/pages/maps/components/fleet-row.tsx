import { Bell } from 'lucide-react'
import { memo } from 'react'

import { DeviceStatusIcon } from '@/components/common/device-row'
import { Checkbox } from '@/components/ui/checkbox'
import { useHasChanged } from '@/hooks/use-has-changed'
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@/lib/device-category'
import { cn } from '@/lib/utils'
import type { CategorizedDevice } from '@/types/categorized-device'

interface FleetRowProps {
    device: CategorizedDevice
    age: string
    selected: boolean
    checked: boolean
    alerted: boolean
    onSelect: (device: CategorizedDevice) => void
    onToggle: (imei: string) => void
}

export const FleetRow = memo(function FleetRow({ device, age, selected, checked, alerted, onSelect, onToggle }: FleetRowProps) {
    const changed = useHasChanged(device.category)
    const name = device.placa || device.imei

    return (
        // content-visibility evita dibujar las filas que no se ven.
        <li className={cn('relative flex items-center gap-2 rounded-md px-2 transition-colors [contain-intrinsic-size:auto_3rem] [content-visibility:auto] hover:bg-accent', selected && 'bg-primary/10')}>
            {changed && (
                <span key={device.category} className='status-flash pointer-events-none absolute inset-0 rounded-md' style={{ backgroundColor: CATEGORY_COLORS[device.category] }} aria-hidden />
            )}
            <Checkbox checked={checked} onCheckedChange={() => onToggle(device.imei)} aria-label={`Marcar ${name}`} />
            <button type='button' aria-pressed={selected} onClick={() => onSelect(device)} className='flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left'>
                <DeviceStatusIcon category={device.category} />
                <span className='min-w-0 flex-1'>
                    <span className='flex items-center gap-1 text-sm font-medium'>
                        <span className='truncate'>{name}</span>
                        {alerted && <Bell className='size-3.5 shrink-0 text-amber-500' aria-label='Con alertas' />}
                    </span>
                    <span className='block truncate text-xs text-muted-foreground'>{CATEGORY_LABELS[device.category]}</span>
                </span>
                <span className='shrink-0 text-right text-xs tabular-nums text-muted-foreground'>
                    {device.category === 'live' && <span className='block font-medium text-foreground'>{Math.round(device.speed)} km/h</span>}
                    <span title='Última señal'>{age}</span>
                </span>
            </button>
        </li>
    )
})
