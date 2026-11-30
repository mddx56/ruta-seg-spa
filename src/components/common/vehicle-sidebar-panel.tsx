import { Car, ChevronDown, Search } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { DEVICE_TAB_VALUES, type DeviceTab, type DeviceTabValue, tabIncludes, toDeviceTab } from '@/lib/device-category'
import { toDeviceDto } from '@/lib/device-selection'
import { useDeviceStore } from '@/stores/device-store'
import { useFleetFilterStore } from '@/stores/fleet-filter-store'
import { useRealtimeStore } from '@/stores/realtime-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import { DeviceRow, DeviceStatusIcon } from './device-row'

const TAB_LABELS: Record<DeviceTabValue, string> = {
    all: 'Todos',
    live: 'En movimiento',
    idling: 'Detenidos',
    parked: 'Apagados y sin conexión',
}

function matchesQuery(device: CategorizedDevice, query: string): boolean {
    if (!query) return true
    const needle = query.toLowerCase()
    return [device.placa, device.imei, device.make, device.model, device.color].some((value) =>
        value?.toLowerCase().includes(needle),
    )
}

interface VehicleListProps {
    devices: CategorizedDevice[]
    tabCounts: Record<DeviceTabValue, number>
    tab: DeviceTab
    onTabChange: (tab: DeviceTabValue) => void
    query: string
    onQueryChange: (query: string) => void
    selectedImei: string | null
    onSelect: (device: CategorizedDevice) => void
}

function VehicleList({ devices, tabCounts, tab, onTabChange, query, onQueryChange, selectedImei, onSelect }: VehicleListProps) {
    return (
        <div className='flex min-h-0 flex-1 flex-col gap-2 p-2'>
            <div className='relative'>
                <Search className='pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' aria-hidden />
                <Input
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                    placeholder='Placa, IMEI o modelo'
                    aria-label='Buscar vehículo'
                    className='h-9 pl-8'
                />
            </div>

            <Tabs value={tab} onValueChange={(value) => onTabChange(toDeviceTab(value))}>
                <TooltipProvider delayDuration={300}>
                    <TabsList className='grid h-auto w-full grid-cols-4'>
                        {DEVICE_TAB_VALUES.map((value) => (
                            <Tooltip key={value}>
                                <TooltipTrigger asChild>
                                    <TabsTrigger value={value} className='gap-1 px-1 py-1.5 text-xs'>
                                        <TabIcon tab={value} />
                                        {tabCounts[value]}
                                    </TabsTrigger>
                                </TooltipTrigger>
                                <TooltipContent side='top'>{TAB_LABELS[value]}</TooltipContent>
                            </Tooltip>
                        ))}
                    </TabsList>
                </TooltipProvider>
            </Tabs>

            <ScrollArea className='min-h-0 flex-1'>
                {devices.length === 0 ? (
                    <p className='px-2 py-6 text-center text-sm text-muted-foreground'>No hay vehículos para mostrar.</p>
                ) : (
                    <ul className='flex flex-col gap-0.5 pr-2'>
                        {devices.map((device) => (
                            <li key={device.imei}>
                                <DeviceRow device={device} selected={device.imei === selectedImei} onSelect={onSelect} />
                            </li>
                        ))}
                    </ul>
                )}
            </ScrollArea>
        </div>
    )
}

function TabIcon({ tab }: { tab: DeviceTabValue }) {
    if (tab === 'all') return <Car className='size-3.5' aria-hidden />
    if (tab === 'parked') return <DeviceStatusIcon category='parked' />
    return <DeviceStatusIcon category={tab} />
}

export function VehicleSidebarPanel({ collapsed }: { collapsed: boolean }) {
    const devices = useRealtimeStore((state) => state.all)
    const tab = useFleetFilterStore((state) => state.tab)
    const setTab = useFleetFilterStore((state) => state.setTab)
    const selectedImei = useDeviceStore((state) => state.selectedDevice?.imei ?? null)
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)
    const [query, setQuery] = useState('')

    const tabCounts = useMemo<Record<DeviceTabValue, number>>(() => {
        const countFor = (value: DeviceTabValue) => devices.filter((device) => tabIncludes(value, device.category)).length
        return { all: countFor('all'), live: countFor('live'), idling: countFor('idling'), parked: countFor('parked') }
    }, [devices])

    const visibleDevices = useMemo(
        () => devices.filter((device) => tabIncludes(tab, device.category) && matchesQuery(device, query)),
        [devices, tab, query],
    )

    const handleSelect = useCallback(
        (device: CategorizedDevice) => {
            setSelectedDevice(device.imei === selectedImei ? null : toDeviceDto(device))
        },
        [selectedImei, setSelectedDevice],
    )

    const listProps = {
        devices: visibleDevices,
        tabCounts,
        tab,
        onTabChange: setTab,
        query,
        onQueryChange: setQuery,
        selectedImei,
        onSelect: handleSelect,
    }

    if (collapsed) {
        return (
            <TooltipProvider delayDuration={300}>
                <Popover>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <PopoverTrigger asChild>
                                <Button variant='ghost' size='icon' aria-label={`Vehículos (${devices.length})`} className='mx-auto'>
                                    <Car />
                                </Button>
                            </PopoverTrigger>
                        </TooltipTrigger>
                        <TooltipContent side='right'>Vehículos ({devices.length})</TooltipContent>
                    </Tooltip>
                    <PopoverContent side='right' align='start' className='flex h-[28rem] w-72 flex-col p-0'>
                        <VehicleList {...listProps} />
                    </PopoverContent>
                </Popover>
            </TooltipProvider>
        )
    }

    return (
        <Collapsible defaultOpen className='group flex min-h-0 flex-1 flex-col border-t'>
            <CollapsibleTrigger asChild>
                <Button variant='ghost' className='h-10 w-full justify-between rounded-none px-4'>
                    <span className='text-sm font-medium'>Vehículos</span>
                    <span className='flex items-center gap-2'>
                        <Badge variant='secondary'>{visibleDevices.length}</Badge>
                        <ChevronDown className='transition-transform group-data-[state=open]:rotate-180' aria-hidden />
                    </span>
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className='collapsibleDropdown flex min-h-0 flex-1 flex-col'>
                <VehicleList {...listProps} />
            </CollapsibleContent>
        </Collapsible>
    )
}
