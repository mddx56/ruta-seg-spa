import { usePendingAlerts } from '@/hooks/use-pending-alerts'
import { useVisibleAlerts } from '@/hooks/use-visible-alerts'
import { alertedImeis } from '@/lib/alert-filters'
import { CATEGORY_COLORS, DEVICE_TAB_LABELS, type DeviceTab } from '@/lib/device-category'
import { cn } from '@/lib/utils'
import { countByTab } from '@/pages/maps/lib/fleet-counts'
import { useFleetFilterStore } from '@/stores/fleet-filter-store'
import { useRealtimeStore } from '@/stores/realtime-store'

const ALERT_COLOR = '#f97316'

type StatKey = DeviceTab | 'alert'

const STATS: { key: StatKey; label: string; color?: string }[] = [
    { key: 'all', label: 'Total' },
    { key: 'live', label: DEVICE_TAB_LABELS.live, color: CATEGORY_COLORS.live },
    { key: 'idling', label: DEVICE_TAB_LABELS.idling, color: CATEGORY_COLORS.idling },
    { key: 'alert', label: 'Alerta', color: ALERT_COLOR },
]

/** Resumen de la flota que a la vez filtra el mapa; tocar la ficha activa quita el filtro. */
export function FleetStats() {
    const devices = useRealtimeStore((state) => state.all)
    const { data: pending } = usePendingAlerts()
    const visible = useVisibleAlerts(pending)
    const tab = useFleetFilterStore((state) => state.tab)
    const alertedOnly = useFleetFilterStore((state) => state.alertedOnly)
    const setTab = useFleetFilterStore((state) => state.setTab)
    const setAlertedOnly = useFleetFilterStore((state) => state.setAlertedOnly)

    const counts = countByTab(devices)
    const alerted = alertedImeis(visible)
    const values: Record<StatKey, number> = { ...counts, alert: devices.filter((device) => alerted.has(device.imei)).length }
    const isActive = (key: StatKey) => (key === 'alert' ? alertedOnly : !alertedOnly && tab === key)

    const select = (key: StatKey) => {
        if (key === 'alert') {
            setAlertedOnly(!alertedOnly)
            setTab('all')
            return
        }
        setAlertedOnly(false)
        setTab(isActive(key) ? 'all' : key)
    }

    const activeLabel = STATS.find(({ key }) => isActive(key))?.label ?? 'Total'

    return (
        <div className='px-2 pb-1'>
            <p className='flex items-center gap-1.5 px-1 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground'>
                <span className='relative flex size-1.5'>
                    <span className='absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:animate-none' />
                    <span className='relative inline-flex size-1.5 rounded-full bg-green-500' />
                </span>
                Flota en vivo
                <span className='ml-auto normal-case tracking-normal'>{activeLabel}</span>
            </p>
            <ul className='flex gap-1'>
                {STATS.map(({ key, label, color }) => (
                    <li key={key} className='flex-1'>
                        <button
                            type='button'
                            title={label}
                            aria-label={`${label}: ${values[key]}`}
                            aria-pressed={isActive(key)}
                            onClick={() => select(key)}
                            className={cn(
                                'flex h-7 w-full items-center justify-center gap-1 rounded-md text-xs font-semibold tabular-nums transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                isActive(key) ? 'bg-secondary ring-1 ring-primary/40' : 'bg-muted/40',
                            )}
                        >
                            <span className='size-1.5 rounded-full' style={{ backgroundColor: color ?? 'currentColor' }} aria-hidden />
                            {values[key]}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    )
}
