import { Car, Maximize2, PanelLeftClose, Search } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'

import { DeviceRow, DeviceStatusIcon } from '@/components/common/device-row'
import { useMapInstance } from '@/components/map/base-map'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { DEVICE_TAB_LABELS, DEVICE_TAB_VALUES, type DeviceTabValue, toDeviceTab } from '@/lib/device-category'
import { toDeviceDto } from '@/lib/device-selection'
import { useDeviceStore } from '@/stores/device-store'
import { useFleetFilterStore } from '@/stores/fleet-filter-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import { DeviceDetail } from './device-detail'
import { cn } from '@/lib/utils'
import { countByTab } from '../lib/fleet-counts'
import { fitToDevices } from './fleet-layers'

interface FleetPanelProps {
    devices: CategorizedDevice[]
    visibleDevices: CategorizedDevice[]
    selectedDevice: CategorizedDevice | null
    /** Muestra la ficha del vehículo dentro del panel; el monitoreo a pantalla completa la dibuja aparte. */
    showDetail?: boolean
    className?: string
}

function matchesQuery(device: CategorizedDevice, query: string): boolean {
    if (!query) return true
    const needle = query.toLowerCase()
    return [device.placa, device.imei, device.make, device.model, device.color].some((value) =>
        value?.toLowerCase().includes(needle),
    )
}

function TabIcon({ tab }: { tab: DeviceTabValue }) {
    if (tab === 'all') return <Car className='size-3.5' aria-hidden />
    return <DeviceStatusIcon category={tab} />
}

export function FleetPanel({ devices, visibleDevices, selectedDevice, showDetail = true, className }: FleetPanelProps) {
    const map = useMapInstance()
    const tab = useFleetFilterStore((state) => state.tab)
    const setTab = useFleetFilterStore((state) => state.setTab)
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)
    const [query, setQuery] = useState('')
    const [open, setOpen] = useState(true)

    const counts = useMemo(() => countByTab(devices), [devices])

    const listed = useMemo(() => visibleDevices.filter((device) => matchesQuery(device, query)), [visibleDevices, query])

    const handleSelect = useCallback(
        (device: CategorizedDevice) => {
            setSelectedDevice(device.imei === selectedDevice?.imei ? null : toDeviceDto(device))
        },
        [selectedDevice?.imei, setSelectedDevice],
    )

    if (!open) {
        return (
            <Button
                variant='secondary'
                className={cn('absolute left-4 top-4 z-[1000] gap-2 shadow-lg', className)}
                aria-label='Abrir flota en vivo'
                onClick={() => setOpen(true)}
            >
                <Car />
                Flota
                <Badge variant='outline'>{counts.all}</Badge>
            </Button>
        )
    }

    return (
        <TooltipProvider delayDuration={300}>
            <Card className={cn(
                    'absolute left-4 top-4 z-[1000] flex h-[min(34rem,calc(100%-2rem))] w-80 max-w-[calc(100%-2rem)] flex-col overflow-hidden bg-background/95 shadow-xl backdrop-blur animate-in fade-in slide-in-from-left-2',
                    className,
                )}>
                <CardHeader className='flex flex-row items-center gap-2 space-y-0 p-3 pb-2'>
                    <div className='min-w-0 flex-1'>
                        <CardTitle className='text-sm'>Flota en vivo</CardTitle>
                        <p className='text-xs text-muted-foreground'>
                            {listed.length} de {counts.all} vehículos
                        </p>
                    </div>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant='ghost'
                                size='icon'
                                className='size-8'
                                aria-label='Ver todos en el mapa'
                                disabled={!map || visibleDevices.length === 0}
                                onClick={() => map && fitToDevices(map, visibleDevices)}
                            >
                                <Maximize2 />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Ver todos en el mapa</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant='ghost' size='icon' className='size-8' aria-label='Ocultar panel' onClick={() => setOpen(false)}>
                                <PanelLeftClose />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Ocultar panel</TooltipContent>
                    </Tooltip>
                </CardHeader>

                {showDetail && selectedDevice && (
                    <>
                        <Separator />
                        <DeviceDetail device={selectedDevice} onClose={() => setSelectedDevice(null)} />
                    </>
                )}

                <Separator />
                <CardContent className='flex min-h-0 flex-1 flex-col gap-2 p-3'>
                    <div className='relative'>
                        <Search className='pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' aria-hidden />
                        <Input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder='Placa, IMEI o modelo'
                            aria-label='Buscar vehículo'
                            className='h-9 pl-8'
                        />
                    </div>

                    <Tabs value={tab} onValueChange={(value) => setTab(toDeviceTab(value))}>
                        <TabsList className='grid h-9 w-full grid-cols-4'>
                            {DEVICE_TAB_VALUES.map((value) => (
                                <Tooltip key={value}>
                                    <TooltipTrigger asChild>
                                        <TabsTrigger value={value} className='gap-1.5 px-1 text-xs'>
                                            <TabIcon tab={value} />
                                            {counts[value]}
                                        </TabsTrigger>
                                    </TooltipTrigger>
                                    <TooltipContent side='bottom'>{DEVICE_TAB_LABELS[value]}</TooltipContent>
                                </Tooltip>
                            ))}
                        </TabsList>
                    </Tabs>

                    <ScrollArea className='min-h-0 flex-1'>
                        {listed.length === 0 ? (
                            <p className='py-6 text-center text-sm text-muted-foreground'>No hay vehículos para mostrar.</p>
                        ) : (
                            <ul className='flex flex-col gap-1 pr-3'>
                                {listed.map((device) => (
                                    <li key={device.imei}>
                                        <DeviceRow device={device} selected={device.imei === selectedDevice?.imei} onSelect={handleSelect} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>
        </TooltipProvider>
    )
}
