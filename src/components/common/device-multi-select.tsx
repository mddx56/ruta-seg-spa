import { useQuery } from '@tanstack/react-query'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { deviceLabel } from '@/lib/device-category'
import { cn } from '@/lib/utils'
import { realtimeService } from '@/services/realtime-service'

interface DeviceMultiSelectProps {
    value: string[]
    onChange: (imeis: string[]) => void
    disabled?: boolean
    /** Texto cuando no hay ninguno marcado, que en las reglas significa "todos". */
    emptyLabel?: string
}

const DEVICES_STALE_MS = 60_000

/** Elige vehículos por placa o IMEI; sin selección, la regla aplica a toda la flota. */
export function DeviceMultiSelect({ value, onChange, disabled, emptyLabel = 'Todos los vehículos' }: DeviceMultiSelectProps) {
    const [open, setOpen] = useState(false)
    const { data: devices = [] } = useQuery({
        queryKey: ['categorized-devices'],
        queryFn: () => realtimeService.getCategorizedDevices(),
        staleTime: DEVICES_STALE_MS,
    })

    const labels = useMemo(() => new Map(devices.map((device) => [device.imei, deviceLabel(device)])), [devices])
    const selected = useMemo(() => new Set(value), [value])

    const toggle = (imei: string) => {
        onChange(selected.has(imei) ? value.filter((item) => item !== imei) : [...value, imei])
    }

    return (
        <div className="space-y-2">
            <Popover open={open} onOpenChange={setOpen} modal>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        disabled={disabled}
                        className={cn('h-10 w-full justify-between px-3 font-normal', value.length === 0 && 'text-muted-foreground')}
                    >
                        <span className="truncate">{value.length === 0 ? emptyLabel : `${value.length} seleccionados`}</span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="z-[99999] w-[--radix-popover-trigger-width] p-0" align="start">
                    <Command>
                        <CommandInput placeholder="Buscar por placa o IMEI" />
                        <CommandList>
                            <CommandEmpty>Sin resultados.</CommandEmpty>
                            {devices.map((device) => (
                                <CommandItem
                                    key={device.imei}
                                    value={`${device.placa} ${device.imei} ${device.make} ${device.model}`}
                                    onSelect={() => toggle(device.imei)}
                                >
                                    <Check className={cn('mr-2 h-4 w-4', selected.has(device.imei) ? 'opacity-100' : 'opacity-0')} />
                                    <div className="flex min-w-0 flex-col">
                                        <span className="truncate">{deviceLabel(device)}</span>
                                        <span className="truncate text-xs text-muted-foreground">
                                            {[device.make, device.model].filter(Boolean).join(' ') || device.imei}
                                        </span>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {value.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {value.map((imei) => (
                        <Badge key={imei} variant="secondary" className="gap-1 pr-1">
                            {labels.get(imei) ?? imei.slice(-6)}
                            <button
                                type="button"
                                onClick={() => toggle(imei)}
                                disabled={disabled}
                                className="rounded-sm p-0.5 hover:bg-muted-foreground/20"
                                aria-label={`Quitar ${labels.get(imei) ?? imei}`}
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    )
}
