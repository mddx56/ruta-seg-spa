import { useQuery } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CATEGORY_COLORS } from '@/lib/device-category'
import { dashboardService } from '@/services/dashboard-service'

const PERIODS = [
    { value: '7', label: '7 días' },
    { value: '30', label: '30 días' },
] as const

const distanceConfig = {
    distance_km: { label: 'Kilómetros', color: 'hsl(var(--primary))' },
} satisfies ChartConfig

const activeConfig = {
    active_vehicles: { label: 'Vehículos activos', color: CATEGORY_COLORS.live },
} satisfies ChartConfig

const topConfig = {
    distance_km: { label: 'Kilómetros', color: 'hsl(var(--primary))' },
} satisfies ChartConfig

function formatDay(value: string): string {
    return format(parseISO(value), 'd MMM', { locale: es })
}

export function ActivitySection() {
    const [period, setPeriod] = useState<string>('7')

    const { data, isLoading, isError } = useQuery({
        queryKey: ['dashboard-activity', period],
        queryFn: () => dashboardService.getActivity(Number(period)),
        select: (response) => response.data,
        retry: false,
        staleTime: 5 * 60_000,
    })

    if (isError) return null

    const tickInterval = period === '30' ? 4 : 0
    const topVehicles = (data?.top_vehicles ?? []).map((vehicle) => ({
        ...vehicle,
        name: vehicle.placa || vehicle.imei.slice(-6),
    }))

    return (
        <section className='space-y-4'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
                <div>
                    <h2 className='text-lg font-semibold tracking-tight'>Actividad de la flota</h2>
                    <p className='text-sm text-muted-foreground'>Kilómetros recorridos y vehículos en movimiento por día</p>
                </div>
                <Tabs value={period} onValueChange={setPeriod}>
                    <TabsList>
                        {PERIODS.map((item) => (
                            <TabsTrigger key={item.value} value={item.value}>
                                {item.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </div>

            {isLoading || !data ? (
                <div className='grid gap-4 lg:grid-cols-3'>
                    <Skeleton className='h-[300px] lg:col-span-2' />
                    <Skeleton className='h-[300px]' />
                </div>
            ) : (
                <div className='grid gap-4 lg:grid-cols-3'>
                    <Card className='lg:col-span-2'>
                        <CardHeader>
                            <CardTitle>Kilómetros por día</CardTitle>
                            <CardDescription>Total recorrido por toda la flota</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={distanceConfig} className='aspect-auto h-[240px] w-full'>
                                <BarChart data={data.daily} margin={{ left: -8, right: 8, top: 8 }}>
                                    <CartesianGrid vertical={false} strokeDasharray='3 3' />
                                    <XAxis
                                        dataKey='date'
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        interval={tickInterval}
                                        tickFormatter={formatDay}
                                    />
                                    <YAxis tickLine={false} axisLine={false} />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={formatDay} />} />
                                    <Bar dataKey='distance_km' fill='var(--color-distance_km)' radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Top vehículos</CardTitle>
                            <CardDescription>Más kilómetros en el período</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {topVehicles.length === 0 ? (
                                <p className='flex h-[240px] items-center justify-center text-sm text-muted-foreground'>
                                    Sin recorridos en el período
                                </p>
                            ) : (
                                <ChartContainer config={topConfig} className='aspect-auto h-[240px] w-full'>
                                    <BarChart data={topVehicles} layout='vertical' margin={{ left: 0, right: 8 }}>
                                        <CartesianGrid horizontal={false} strokeDasharray='3 3' />
                                        <XAxis type='number' hide />
                                        <YAxis type='category' dataKey='name' tickLine={false} axisLine={false} width={72} />
                                        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                                        <Bar dataKey='distance_km' fill='var(--color-distance_km)' radius={4} />
                                    </BarChart>
                                </ChartContainer>
                            )}
                        </CardContent>
                    </Card>

                    <Card className='lg:col-span-3'>
                        <CardHeader>
                            <CardTitle>Vehículos activos por día</CardTitle>
                            <CardDescription>Vehículos que circularon al menos 100 metros</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={activeConfig} className='aspect-auto h-[200px] w-full'>
                                <LineChart data={data.daily} margin={{ left: -8, right: 16, top: 8 }}>
                                    <CartesianGrid vertical={false} strokeDasharray='3 3' />
                                    <XAxis
                                        dataKey='date'
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        interval={tickInterval}
                                        tickFormatter={formatDay}
                                    />
                                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={formatDay} />} />
                                    <Line
                                        dataKey='active_vehicles'
                                        type='monotone'
                                        stroke='var(--color-active_vehicles)'
                                        strokeWidth={2}
                                        dot={{ r: 3 }}
                                    />
                                </LineChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                </div>
            )}
        </section>
    )
}
