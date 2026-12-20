import { format } from 'date-fns'
import { Download } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { downloadCsv } from '@/lib/csv'
import type { TimelineEvent } from '@/types/route-history'
import { formatMinutes, summarizeTrips } from '../lib/trip-summary'
import { tripsToCsv } from '../lib/trips-csv'

interface TripSummaryCardProps {
    events: TimelineEvent[]
    vehicleLabel: string
}

/** Resumen del recorrido consultado y su descarga en CSV. */
export function TripSummaryCard({ events, vehicleLabel }: TripSummaryCardProps) {
    const summary = summarizeTrips(events)
    const items = [
        { label: 'Distancia', value: `${summary.distanceKm.toFixed(1)} km` },
        { label: 'En movimiento', value: formatMinutes(summary.movingMinutes) },
        { label: 'Viajes', value: String(summary.trips) },
        { label: 'Vel. máxima', value: `${Math.round(summary.maxSpeed)} km/h` },
    ]

    const exportCsv = () => {
        const day = events[0] ? format(new Date(events[0].start_time), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')
        downloadCsv(`historial_${vehicleLabel || 'vehiculo'}_${day}.csv`, tripsToCsv(events))
    }

    return (
        <Card className='absolute bottom-8 left-4 z-[1002] w-64 space-y-3 bg-background/95 p-3 shadow-xl backdrop-blur'>
            <dl className='grid grid-cols-2 gap-3'>
                {items.map(({ label, value }) => (
                    <div key={label}>
                        <dd className='text-base font-semibold leading-none'>{value}</dd>
                        <dt className='mt-1 text-xs text-muted-foreground'>{label}</dt>
                    </div>
                ))}
            </dl>
            <Button variant='outline' size='sm' className='w-full' onClick={exportCsv}>
                <Download />
                Exportar CSV
            </Button>
        </Card>
    )
}
