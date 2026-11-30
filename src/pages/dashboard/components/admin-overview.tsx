import { FolderTree, Car, UserX, Users, type LucideIcon } from 'lucide-react'
import { Bar, BarChart, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import type { DashboardStats } from '@/services/dashboard-service'

const chartConfig = {
    installed: { label: 'Instalados', color: 'hsl(var(--primary))' },
    free: { label: 'Sin instalar', color: 'hsl(var(--muted-foreground) / 0.35)' },
} satisfies ChartConfig

interface AdminKpiProps {
    title: string
    value: number
    hint: string
    icon: LucideIcon
}

function AdminKpi({ title, value, hint, icon: Icon }: AdminKpiProps) {
    return (
        <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>{title}</CardTitle>
                <Icon className='size-4 text-muted-foreground' aria-hidden />
            </CardHeader>
            <CardContent>
                <div className='text-2xl font-bold'>{value.toLocaleString()}</div>
                <p className='text-xs text-muted-foreground'>{hint}</p>
            </CardContent>
        </Card>
    )
}

export function AdminOverview({ stats, loading }: { stats?: DashboardStats; loading: boolean }) {
    if (loading) {
        return (
            <div className='grid gap-4 lg:grid-cols-3'>
                <Skeleton className='h-[180px]' />
                <Skeleton className='h-[180px] lg:col-span-2' />
            </div>
        )
    }
    if (!stats) return null

    const installation = [
        { name: 'devices', installed: stats.devices_with_installation, free: stats.devices_without_installation },
    ]

    return (
        <div className='grid gap-4 lg:grid-cols-3'>
            <Card>
                <CardHeader>
                    <CardTitle>Dispositivos</CardTitle>
                    <CardDescription>{stats.total_devices} registrados, instalados vs disponibles</CardDescription>
                </CardHeader>
                <CardContent className='flex flex-col gap-3'>
                    <ChartContainer config={chartConfig} className='aspect-auto h-[56px] w-full'>
                        <BarChart data={installation} layout='vertical' margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
                            <XAxis type='number' hide />
                            <YAxis type='category' dataKey='name' hide />
                            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                            <Bar dataKey='installed' stackId='a' fill='var(--color-installed)' radius={[6, 0, 0, 6]} />
                            <Bar dataKey='free' stackId='a' fill='var(--color-free)' radius={[0, 6, 6, 0]} />
                        </BarChart>
                    </ChartContainer>
                    <ul className='flex flex-col gap-1.5 text-sm'>
                        <li className='flex items-center gap-2'>
                            <span className='size-2.5 rounded-sm bg-primary' />
                            <span className='flex-1 text-muted-foreground'>Instalados</span>
                            <span className='font-medium tabular-nums'>{stats.devices_with_installation}</span>
                        </li>
                        <li className='flex items-center gap-2'>
                            <span className='size-2.5 rounded-sm bg-muted-foreground/35' />
                            <span className='flex-1 text-muted-foreground'>Sin instalar</span>
                            <span className='font-medium tabular-nums'>{stats.devices_without_installation}</span>
                        </li>
                    </ul>
                </CardContent>
            </Card>

            <div className='grid gap-4 sm:grid-cols-2 lg:col-span-2'>
                <AdminKpi
                    title='Usuarios'
                    value={stats.total_users}
                    hint={`${stats.users_with_installations} con instalación activa`}
                    icon={Users}
                />
                <AdminKpi title='Suspendidos' value={stats.suspended_users} hint='Cuentas bloqueadas' icon={UserX} />
                <AdminKpi title='Vehículos' value={stats.total_vehicles} hint='Registrados' icon={Car} />
                <AdminKpi title='Grupos' value={stats.total_groups} hint='Creados' icon={FolderTree} />
            </div>
        </div>
    )
}
