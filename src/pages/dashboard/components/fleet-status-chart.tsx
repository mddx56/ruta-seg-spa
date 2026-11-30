import { Cell, Pie, PieChart } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { CATEGORY_COLORS, CATEGORY_LABELS, type DeviceCategory, type DeviceTab } from '@/lib/device-category'
import type { FleetStats } from '../lib/fleet-stats'

const chartConfig = Object.fromEntries(
    (Object.keys(CATEGORY_LABELS) as DeviceCategory[]).map((category) => [
        category,
        { label: CATEGORY_LABELS[category], color: CATEGORY_COLORS[category] },
    ]),
) satisfies ChartConfig

interface FleetStatusChartProps {
    stats: FleetStats
    onSelectTab: (tab: DeviceTab) => void
}

export function FleetStatusChart({ stats, onSelectTab }: FleetStatusChartProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Estado de la flota</CardTitle>
                <CardDescription>Haz clic en un estado para verlo en el mapa</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-4'>
                <div className='relative'>
                    <ChartContainer config={chartConfig} className='mx-auto aspect-square max-h-[220px]'>
                        <PieChart>
                            <ChartTooltip content={<ChartTooltipContent hideLabel nameKey='category' />} />
                            <Pie
                                data={stats.byCategory}
                                dataKey='count'
                                nameKey='category'
                                innerRadius='62%'
                                strokeWidth={2}
                                onClick={(_, index) => onSelectTab(stats.byCategory[index].category)}
                                className='cursor-pointer'
                            >
                                {stats.byCategory.map((item) => (
                                    <Cell key={item.category} fill={item.fill} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ChartContainer>
                    <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
                        <span className='text-3xl font-bold'>{stats.total}</span>
                        <span className='text-xs text-muted-foreground'>vehículos</span>
                    </div>
                </div>
                <ul className='grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm'>
                    {stats.byCategory.map((item) => (
                        <li key={item.category} className='flex items-center gap-2'>
                            <span className='size-2.5 shrink-0 rounded-sm' style={{ backgroundColor: item.fill }} />
                            <span className='flex-1 truncate text-muted-foreground'>{item.label}</span>
                            <span className='font-medium tabular-nums'>{item.count}</span>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    )
}
