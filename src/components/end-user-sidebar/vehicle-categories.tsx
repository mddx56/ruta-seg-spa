import { Car, ChevronRight, Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import { DeviceRow } from '@/components/common/device-row'
import { VehicleTypeBadge } from '@/components/common/vehicle-type-icon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { toDeviceDto } from '@/lib/device-selection'
import { cn } from '@/lib/utils'
import { useFleetVehicleTypes } from '@/pages/maps/lib/use-fleet-vehicle-types'
import { useDeviceStore } from '@/stores/device-store'
import { useRealtimeStore } from '@/stores/realtime-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import type { TypeVehicle } from '@/types/schemas'

function matchesQuery(device: CategorizedDevice, query: string): boolean {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
    const haystack = [device.placa, device.imei, device.make, device.model, device.color].join(' ').toLowerCase()
    return tokens.every((token) => haystack.includes(token))
}

interface DeviceListProps {
    devices: CategorizedDevice[]
    emptyText: string
    typeOf: (device: CategorizedDevice) => TypeVehicle | undefined
}

function DeviceList({ devices, emptyText, typeOf }: DeviceListProps) {
    const selectedImei = useDeviceStore((state) => state.selectedDevice?.imei)
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)

    if (devices.length === 0) return <p className='p-3 text-center text-sm text-muted-foreground'>{emptyText}</p>

    return (
        <ScrollArea className='max-h-72'>
            <ul className='flex flex-col gap-1 pr-2'>
                {devices.map((device) => {
                    const type = typeOf(device)
                    return (
                        <li key={device.imei}>
                            <DeviceRow
                                device={device}
                                selected={device.imei === selectedImei}
                                typeIcon={type && <VehicleTypeBadge type={type} className='size-7' />}
                                onSelect={(item) => setSelectedDevice(toDeviceDto(item))}
                            />
                        </li>
                    )
                })}
            </ul>
        </ScrollArea>
    )
}

/** Buscador de vehículos y categorías (tipos de vehículo) con su lista de unidades al costado. */
export function VehicleCategories() {
    const devices = useRealtimeStore((state) => state.all)
    const { types, selected, setSelected, typeOf } = useFleetVehicleTypes(true)
    const [query, setQuery] = useState('')

    const results = useMemo(() => (query.trim() ? devices.filter((device) => matchesQuery(device, query)) : []), [devices, query])

    return (
        <div className='flex flex-col gap-1'>
            <p className='px-3 pb-1 pt-3 text-xs font-medium uppercase tracking-wider text-muted-foreground'>Filtrar por categoría</p>
            <div className='px-2 pb-1'>
                <div className='relative'>
                    <Search className='pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' aria-hidden />
                    <Input
                        type='search'
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder='Placa, modelo, color…'
                        aria-label='Buscar vehículo'
                        className='h-9 pl-8'
                    />
                </div>
            </div>

            {query.trim() ? (
                <div className='px-2'>
                    <p className='px-1 pb-1 text-xs text-muted-foreground'>
                        {results.length} {results.length === 1 ? 'coincidencia' : 'coincidencias'}
                    </p>
                    <DeviceList devices={results} emptyText={`Sin resultados para «${query.trim()}».`} typeOf={typeOf} />
                </div>
            ) : (
                <ul className='flex flex-col gap-0.5 px-2'>
                    <CategoryRow label='Todos los vehículos' count={devices.length} active={selected === null} onSelect={() => setSelected(null)}>
                        <DeviceList devices={devices} emptyText='No hay unidades.' typeOf={typeOf} />
                    </CategoryRow>
                    {types.map((type) => (
                        <CategoryRow key={type.id} label={type.name} count={type.count} icon={<VehicleTypeBadge type={type} className='size-6' />} active={selected === type.id} onSelect={() => setSelected(type.id)}>
                            <DeviceList devices={devices.filter((device) => typeOf(device)?.id === type.id)} emptyText='No hay unidades en esta categoría.' typeOf={typeOf} />
                        </CategoryRow>
                    ))}
                </ul>
            )}
        </div>
    )
}

interface CategoryRowProps {
    label: string
    icon?: React.ReactNode
    count: number
    active: boolean
    onSelect: () => void
    children: React.ReactNode
}

function CategoryRow({ label, icon, count, active, onSelect, children }: CategoryRowProps) {
    return (
        <li className='flex items-center gap-0.5'>
            <Button
                variant={active ? 'secondary' : 'ghost'}
                size='sm'
                aria-pressed={active}
                onClick={onSelect}
                className={cn('h-9 min-w-0 flex-1 justify-start gap-2 px-3 font-normal', active && 'font-medium')}
            >
                {icon ?? <Car className='size-4' />}
                <span className='flex-1 truncate text-left'>{label}</span>
                <Badge variant='outline' className='px-1.5 py-0 text-[10px]'>{count}</Badge>
            </Button>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant='ghost' size='icon' className='size-8 shrink-0' aria-label={`Ver unidades de ${label}`}>
                        <ChevronRight />
                    </Button>
                </PopoverTrigger>
                <PopoverContent side='right' align='start' sideOffset={12} className='z-[1100] w-72 p-2'>
                    <p className='px-2 pb-2 text-sm font-medium'>{label}</p>
                    {children}
                </PopoverContent>
            </Popover>
        </li>
    )
}
