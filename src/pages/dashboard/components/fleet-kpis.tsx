import { BatteryLow, Car, Gauge, SatelliteDish, WifiOff, type LucideIcon } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { FleetStats } from '../lib/fleet-stats'

interface KpiProps {
    title: string
    value: number
    hint: string
    icon: LucideIcon
    tone?: string
}

function Kpi({ title, value, hint, icon: Icon, tone }: KpiProps) {
    return (
        <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>{title}</CardTitle>
                <Icon className={cn('size-4 text-muted-foreground', value > 0 && tone)} aria-hidden />
            </CardHeader>
            <CardContent>
                <div className='text-2xl font-bold'>{value.toLocaleString()}</div>
                <p className='text-xs text-muted-foreground'>{hint}</p>
            </CardContent>
        </Card>
    )
}

export function FleetKpis({ stats, loading }: { stats: FleetStats; loading: boolean }) {
    if (loading) {
        return (
            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-5'>
                {Array.from({ length: 5 }, (_, index) => (
                    <Skeleton key={index} className='h-[104px]' />
                ))}
            </div>
        )
    }

    return (
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-5'>
            <Kpi title='Flota total' value={stats.total} hint='Vehículos con dispositivo' icon={Car} />
            <Kpi
                title='En movimiento'
                value={stats.moving}
                hint='Circulando ahora'
                icon={Gauge}
                tone='text-green-600 dark:text-green-400'
            />
            <Kpi
                title='Sin reportar'
                value={stats.stale}
                hint='Más de 24 horas sin señal'
                icon={WifiOff}
                tone='text-red-600 dark:text-red-400'
            />
            <Kpi
                title='Batería baja'
                value={stats.lowBattery}
                hint='Menos del 20%'
                icon={BatteryLow}
                tone='text-amber-600 dark:text-amber-400'
            />
            <Kpi
                title='GPS sin señal'
                value={stats.noGps}
                hint='Sin posición satelital'
                icon={SatelliteDish}
                tone='text-amber-600 dark:text-amber-400'
            />
        </div>
    )
}
