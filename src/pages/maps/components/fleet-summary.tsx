import { Card } from '@/components/ui/card'
import { CATEGORY_COLORS, DEVICE_TAB_SHORT_LABELS } from '@/lib/device-category'
import type { CategorizedDevice } from '@/types/categorized-device'
import { countByTab } from '../lib/fleet-counts'

const SEGMENTS = [
    { tab: 'live', color: CATEGORY_COLORS.live },
    { tab: 'idling', color: CATEGORY_COLORS.idling },
    { tab: 'parked', color: CATEGORY_COLORS.parked },
] as const

export function FleetSummary({ devices }: { devices: CategorizedDevice[] }) {
    const counts = countByTab(devices)

    return (
        <Card className='flex w-80 shrink-0 flex-col gap-2 bg-background/95 p-3 shadow-xl backdrop-blur'>
            <p className='text-sm font-semibold'>Flota en vivo</p>
            <dl className='grid grid-cols-4 gap-2 text-center'>
                <div>
                    <dd className='text-xl font-semibold leading-none'>{counts.all}</dd>
                    <dt className='mt-1 text-xs text-muted-foreground'>Total</dt>
                </div>
                {SEGMENTS.map(({ tab, color }) => (
                    <div key={tab}>
                        <dd className='text-xl font-semibold leading-none' style={{ color }}>
                            {counts[tab]}
                        </dd>
                        <dt className='mt-1 truncate text-xs text-muted-foreground'>{DEVICE_TAB_SHORT_LABELS[tab]}</dt>
                    </div>
                ))}
            </dl>
            <div className='flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-muted' aria-hidden>
                {SEGMENTS.map(({ tab, color }) => (
                    <span key={tab} style={{ flexGrow: counts[tab], backgroundColor: color }} />
                ))}
            </div>
        </Card>
    )
}
