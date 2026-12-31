import { Bell, Car, Maximize2, PanelLeftClose, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { DeviceStatusIcon } from '@/components/common/device-row'
import { useMapInstance } from '@/components/map/base-map'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useNow } from '@/hooks/use-now'
import { DEVICE_TAB_LABELS, DEVICE_TAB_VALUES, type DeviceTab, toDeviceTab } from '@/lib/device-category'
import { toDeviceDto } from '@/lib/device-selection'
import { formatShortAge } from '@/lib/format-ago'
import { lastSeenDate } from '@/lib/last-seen'
import { useDeviceStore } from '@/stores/device-store'
import { useFleetFilterStore } from '@/stores/fleet-filter-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import { countByTab } from '../lib/fleet-counts'
import { FLEET_SORT_LABELS, type FleetSort, sortFleet } from '../lib/fleet-list'
import { DeviceDetail } from './device-detail'
import { fitToDevices } from './fleet-layers'
import { FleetRow } from './fleet-row'
import { SlidePresence } from './slide-presence'

interface FleetPanelProps {
    devices: CategorizedDevice[]
    visibleDevices: CategorizedDevice[]
    selectedDevice: CategorizedDevice | null
    alerted: Set<string>
}

function TabIcon({ tab }: { tab: DeviceTab }) {
    if (tab === 'all') return <Car className='size-3.5' aria-hidden />
    return <DeviceStatusIcon category={tab} />
}

/** Al ver solo los marcados, el mapa los encuadra cada vez que cambia cuáles son. */
function useFitChecked(visibleDevices: CategorizedDevice[], active: boolean) {
    const map = useMapInstance()
    const key = active ? visibleDevices.map((device) => device.imei).sort().join() : ''

    useEffect(() => {
        if (map && key) fitToDevices(map, visibleDevices)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, key])
}

export function FleetPanel({ devices, visibleDevices, selectedDevice, alerted }: FleetPanelProps) {
    const map = useMapInstance()
    const now = useNow()
    const { tab, setTab, query, setQuery, sort, setSort, alertedOnly, setAlertedOnly, checked, toggleChecked, clearChecked, onlyChecked, setOnlyChecked } =
        useFleetFilterStore()
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)
    const [open, setOpen] = useState(true)

    const counts = useMemo(() => countByTab(devices), [devices])
    const listed = useMemo(() => sortFleet(visibleDevices, sort, alerted), [visibleDevices, sort, alerted])
    useFitChecked(visibleDevices, onlyChecked)

    const handleSelect = useCallback(
        (device: CategorizedDevice) => {
            const current = useDeviceStore.getState().selectedDevice?.imei
            setSelectedDevice(device.imei === current ? null : toDeviceDto(device))
        },
        [setSelectedDevice],
    )

    return (
        <TooltipProvider delayDuration={300}>
            {!open && (
                <Button variant='secondary' className='absolute left-4 top-4 z-[1000] gap-2 shadow-lg' aria-label='Abrir flota en vivo' onClick={() => setOpen(true)}>
                    <Car />
                    Flota
                    <Badge variant='outline'>{counts.all}</Badge>
                </Button>
            )}

            <SlidePresence show={open} from='left' className='absolute bottom-4 left-4 top-4 z-[1000] flex w-80 max-w-[calc(100%-2rem)] max-md:bottom-auto max-md:h-[55%]'>
                <Card className='flex w-full flex-col gap-0 overflow-hidden bg-background/95 shadow-xl backdrop-blur'>
                    <CardHeader className='flex flex-row items-center gap-2 space-y-0 p-3 pb-2'>
                        <div className='min-w-0 flex-1'>
                            <CardTitle className='text-sm'>Flota en vivo</CardTitle>
                            <p className='truncate text-xs text-muted-foreground'>
                                {DEVICE_TAB_LABELS[tab]}: {listed.length} de {counts.all}
                            </p>
                        </div>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant='ghost' size='icon' className='size-8' aria-label='Ver todos en el mapa' disabled={!map || visibleDevices.length === 0} onClick={() => map && fitToDevices(map, visibleDevices)}>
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

                    <CardContent className='flex min-h-0 flex-1 flex-col gap-2 p-3 pt-0'>
                        <div className='relative'>
                            <Search className='pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' aria-hidden />
                            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder='Placa, IMEI o modelo' aria-label='Buscar vehículo' className='h-9 pl-8' />
                        </div>

                        <Tabs value={tab} onValueChange={(value) => setTab(toDeviceTab(value))}>
                            <TabsList className='grid h-9 w-full grid-cols-5'>
                                {DEVICE_TAB_VALUES.map((value) => (
                                    <Tooltip key={value}>
                                        <TooltipTrigger asChild>
                                            <TabsTrigger value={value} aria-label={`${DEVICE_TAB_LABELS[value]}: ${counts[value]}`} className='gap-1.5 px-1 text-xs tabular-nums'>
                                                <TabIcon tab={value} />
                                                {counts[value]}
                                            </TabsTrigger>
                                        </TooltipTrigger>
                                        <TooltipContent side='bottom'>{DEVICE_TAB_LABELS[value]}</TooltipContent>
                                    </Tooltip>
                                ))}
                            </TabsList>
                        </Tabs>

                        <div className='flex items-center gap-2'>
                            <Button variant={alertedOnly ? 'default' : 'outline'} size='sm' className='h-8 gap-1.5 text-xs' aria-pressed={alertedOnly} onClick={() => setAlertedOnly(!alertedOnly)}>
                                <Bell />
                                Con alertas
                            </Button>
                            <Select value={sort} onValueChange={(value) => setSort(value as FleetSort)}>
                                <SelectTrigger className='h-8 flex-1 text-xs' aria-label='Ordenar la lista'>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className='z-[1001]'>
                                    {Object.entries(FLEET_SORT_LABELS).map(([value, label]) => (
                                        <SelectItem key={value} value={value} className='text-xs'>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <ScrollArea className='min-h-0 flex-1'>
                            {listed.length === 0 ? (
                                <p className='py-6 text-center text-sm text-muted-foreground'>No hay vehículos para mostrar.</p>
                            ) : (
                                <ul className='flex flex-col gap-0.5 pr-3'>
                                    {listed.map((device) => (
                                        <FleetRow
                                            key={device.imei}
                                            device={device}
                                            age={formatShortAge(lastSeenDate(device), now)}
                                            selected={device.imei === selectedDevice?.imei}
                                            checked={checked.has(device.imei)}
                                            alerted={alerted.has(device.imei)}
                                            onSelect={handleSelect}
                                            onToggle={toggleChecked}
                                        />
                                    ))}
                                </ul>
                            )}
                        </ScrollArea>

                        <SlidePresence show={checked.size > 0} from='bottom' className='flex items-center gap-2 border-t pt-2'>
                            <span className='flex-1 text-xs tabular-nums text-muted-foreground'>
                                {checked.size} {checked.size === 1 ? 'marcado' : 'marcados'}
                            </span>
                            <Button size='sm' className='h-8 text-xs' variant={onlyChecked ? 'secondary' : 'default'} aria-pressed={onlyChecked} onClick={() => setOnlyChecked(!onlyChecked)}>
                                {onlyChecked ? 'Ver toda la flota' : 'Ver solo estos'}
                            </Button>
                            <Button size='sm' className='h-8 text-xs' variant='ghost' onClick={clearChecked}>
                                Limpiar
                            </Button>
                        </SlidePresence>
                    </CardContent>
                </Card>
            </SlidePresence>

            <SlidePresence
                show={selectedDevice !== null}
                from='right'
                className='absolute right-20 top-4 z-[1000] max-h-[calc(100%-2rem)] w-80 overflow-y-auto rounded-lg border bg-background/95 shadow-xl backdrop-blur max-md:bottom-4 max-md:left-4 max-md:right-4 max-md:top-auto max-md:max-h-[40%] max-md:w-auto'
            >
                {selectedDevice && <DeviceDetail device={selectedDevice} onClose={() => setSelectedDevice(null)} />}
            </SlidePresence>
        </TooltipProvider>
    )
}
