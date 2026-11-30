import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import type { FleetStats } from '../lib/fleet-stats'

const chartConfig = {
    count: { label: 'Vehículos', color: 'hsl(var(--primary))' },
} satisfies ChartConfig

export function SpeedChart({ stats }: { stats: FleetStats }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Velocidad actual</CardTitle>
                <CardDescription>Vehículos por rango en km/h, solo los conectados</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className='aspect-auto h-[280px] w-full'>
                    <BarChart data={stats.bySpeed} margin={{ left: -16, right: 8, top: 8 }}>
                        <CartesianGrid vertical={false} strokeDasharray='3 3' />
                        <XAxis dataKey='range' tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                        <Bar dataKey='count' fill='var(--color-count)' radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
