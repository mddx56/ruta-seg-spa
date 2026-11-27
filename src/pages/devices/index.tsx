import { AlertModal } from '@/components/custom/alert-modal'
import { Button } from '@/components/custom/button'
import { Layout, LayoutBody, LayoutHeader } from '@/components/custom/layout'
import ThemeSwitch from '@/components/theme-switch'
import { TopNav } from '@/components/top-nav'
import { UserNav } from '@/components/user-nav'
import topNav from '@/data/top-nav'
import { deviceService } from '@/services/device-service'
import { dashboardService } from '@/services/dashboard-service'
import { Device } from '@/types/schemas'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Smartphone, CheckCircle2, XCircle, Search, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { motion } from "motion/react"
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth-store'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { columns } from './components/columns'
import { DataTable } from './components/data-table'
import { DeviceModal } from './components/device-modal'
import { DeviceDetailModal } from './components/device-detail-modal'
import { DeviceQrModal } from './components/device-qr-modal'
import { DeviceImportModal } from './components/device-import-modal'
import { DeviceExportModal } from './components/device-export-modal'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Download, Upload, Loader2 } from 'lucide-react'
import * as XLSX from 'xlsx'
import { format } from 'date-fns'
import { PaginationState, SortingState, ColumnFiltersState } from '@tanstack/react-table'
import { keepPreviousData } from '@tanstack/react-query'
import { isAdminRole, ROLE_INSTALLER } from '@/lib/roles'

export default function DevicePage() {
    const { user } = useAuthStore()
    const navigate = useNavigate()

    useEffect(() => {
        const role = user?.role ? String(user.role).trim().toLowerCase() : ''
        if (user && !isAdminRole(role) && role !== ROLE_INSTALLER) {
            navigate('/', { replace: true })
        }
    }, [user, navigate])

    const role = user?.role ? String(user.role).trim().toLowerCase() : ''
    if (user && !isAdminRole(role) && role !== ROLE_INSTALLER) {
        return null
    }

    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [deviceToEdit, setDeviceToEdit] = useState<Device | null>(null)
    const [deviceToToggle, setDeviceToToggle] = useState<Device | null>(null)
    const [qrOpen, setQrOpen] = useState(false)
    const [deviceToQr, setDeviceToQr] = useState<Device | null>(null)

    // Export/Import state
    const [importOpen, setImportOpen] = useState(false)
    const [exporting, setExporting] = useState(false)
    const [exportModalOpen, setExportModalOpen] = useState(false)

    // Detail modal state
    const [detailOpen, setDetailOpen] = useState(false)
    const [deviceDetail, setDeviceDetail] = useState<any | null>(null)
    const [detailLoading, setDetailLoading] = useState(false)

    const queryClient = useQueryClient()

    // Server-side state
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    })
    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([{ id: 'status', value: true }])
    const [searchInput, setSearchInput] = useState('')
    const [searchTerm, setSearchTerm] = useState('')

    // Debounce: evita disparar una request por cada tecla
    useEffect(() => {
        const timer = setTimeout(() => setSearchTerm(searchInput), 500)
        return () => clearTimeout(timer)
    }, [searchInput])

    const { data: devicesResponse, isLoading } = useQuery({
        queryKey: ['devices', pagination, sorting, searchTerm, columnFilters],
        queryFn: async () => deviceService.getDevicesList({
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize,
            search: searchTerm,
            sort: sorting[0]?.id,
            order: sorting[0]?.desc ? 'desc' : 'asc',
            status: columnFilters.find(f => f.id === 'status')?.value as boolean | undefined,
        }),
        placeholderData: keepPreviousData,
    })

    const { data: statsResponse, isLoading: statsLoading } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: () => dashboardService.getStats(),
    })
    const stats = statsResponse?.data

    const statCards = [
        { title: 'Total Dispositivos', value: stats?.total_devices ?? 0, icon: Smartphone },
        { title: 'Instalados', value: stats?.devices_with_installation ?? 0, icon: CheckCircle2 },
        { title: 'Sin Instalar', value: stats?.devices_without_installation ?? 0, icon: XCircle },
    ]

    const statusFilterValue = columnFilters.find(f => f.id === 'status')?.value as boolean | undefined
    const activeStatusTab = statusFilterValue === undefined ? 'all' : statusFilterValue ? 'active' : 'inactive'
    const handleStatusTabChange = (value: string) => {
        const filterValue = value === 'all' ? undefined : value === 'active'
        setColumnFilters(filterValue === undefined ? [] : [{ id: 'status', value: filterValue }])
    }

    const onEdit = (device: Device) => {
        setDeviceToEdit(device)
        setOpen(true)
    }

    const onViewDetail = async (device: Device) => {
        setDetailOpen(true)
        setDeviceDetail(null)
        setDetailLoading(true)
        try {
            const result: any = await deviceService.getDevice(device.imei)
            // Assuming response data structure
            if (result.data) {
                setDeviceDetail(result.data)
            } else {
                setDeviceDetail(result)
            }
        } catch (error) {
            console.error(error)
            toast.error('Error al cargar detalles del dispositivo')
            setDetailOpen(false)
        } finally {
            setDetailLoading(false)
        }
    }

    const onShowQr = (device: Device) => {
        setDeviceToQr(device)
        setQrOpen(true)
    }

    const onToggleStatus = (device: Device) => {
        setDeviceToToggle(device)
    }

    const confirmToggleStatus = async () => {
        if (!deviceToToggle) return
        try {
            setLoading(true)
            await deviceService.deleteDevice(deviceToToggle.imei)
            toast.success(deviceToToggle.status ? 'Dispositivo deshabilitado' : 'Dispositivo habilitado')
            queryClient.invalidateQueries({ queryKey: ['devices'] })
            setDeviceToToggle(null)
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Algo salió mal')
        } finally {
            setLoading(false)
        }
    }

    const handleModalClose = (isOpen: boolean) => {
        setOpen(isOpen)
        if (!isOpen) {
            setDeviceToEdit(null)
        }
    }

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: ['devices'] })
    }

    const handleExport = async (exportAllValues: boolean) => {
        try {
            setExporting(true)
            const response = await deviceService.exportDevices(exportAllValues)
            
            // Map JSON keys to Excel column headers based on backend contract
            const exportData = response.data.map((item: any) => ({
                'IMEI': item.imei,
                'Código SIM': item.cod_sim,
                'Número Teléfono': item.sim_phone_number,
                'Proveedor': item.sim_provider,
                'Estado': item.status
            }))

            const ws = XLSX.utils.json_to_sheet(exportData)
            // Ajustar anchos de columna: IMEI y Código SIM más anchos para 20 dígitos
            ws['!cols'] = [
                { wch: 25 }, // IMEI
                { wch: 25 }, // Código SIM
                { wch: 18 }, // Número Teléfono
                { wch: 16 }, // Proveedor
                { wch: 10 }, // Estado
            ]
            const wb = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(wb, ws, 'Dispositivos')
            
            const fileDate = format(new Date(), 'yyyy-MM-dd')
            XLSX.writeFile(wb, `dispositivos_${fileDate}.xlsx`)
            toast.success('exportación de dispositivos completada')
            setExportModalOpen(false)
        } catch (error) {
            toast.error('Error al exportar dispositivos')
        } finally {
            setExporting(false)
        }
    }

    const data = devicesResponse?.data || []
    const meta = devicesResponse?.pagination || devicesResponse?.meta || {}
    const pageCount = meta.max_page || meta.last_page || (meta.total ? Math.ceil(meta.total / pagination.pageSize) : -1)
    const totalRows = meta.total

    return (
        <Layout>
            <LayoutHeader>
                <TopNav links={topNav} />
                <div className="ml-auto flex items-center space-x-4">
                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>
            <LayoutBody className="space-y-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center justify-between space-y-2"
                >
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Dispositivos</h2>
                        <p className="text-sm text-muted-foreground">
                            Rastreadores GPS registrados y su estado de instalación.
                        </p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="relative w-full max-w-[220px]">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Buscar por IMEI o SIM..."
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                className="pl-9 pr-9"
                            />
                            {searchInput && (
                                <button
                                    type="button"
                                    onClick={() => setSearchInput('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground opacity-70 hover:opacity-100"
                                >
                                    <span className="sr-only">Limpiar búsqueda</span>
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                        <Button variant="outline" onClick={() => setExportModalOpen(true)} disabled={exporting}>
                            {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                            Exportar Excel
                        </Button>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span tabIndex={0}>
                                        <Button variant="secondary" disabled className="cursor-not-allowed opacity-50">
                                            <Upload className="mr-2 h-4 w-4" /> Importar Dispositivos
                                        </Button>
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Próximamente</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                        <Button onClick={() => setOpen(true)}>
                            <Plus className='mr-2 h-4 w-4' /> Agregar
                        </Button>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.4 }}
                    className="flex items-center gap-3"
                >
                    <div className="grid flex-1 gap-3 sm:grid-cols-3">
                        {statCards.map((stat) => {
                            const Icon = stat.icon
                            return (
                                <Card key={stat.title}>
                                    <CardContent className="flex items-center gap-3 p-3">
                                        <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs text-muted-foreground leading-none truncate">{stat.title}</p>
                                            {statsLoading ? (
                                                <div className="h-6 w-10 bg-muted animate-pulse rounded mt-1.5" />
                                            ) : (
                                                <p className="text-xl font-bold leading-none mt-1.5">{stat.value}</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>

                    <Tabs value={activeStatusTab} onValueChange={handleStatusTabChange} className="shrink-0">
                        <TabsList className="h-9 bg-muted p-0.5">
                            <TabsTrigger
                                value="active"
                                className="text-xs px-3 data-[state=active]:bg-green-500/15 data-[state=active]:text-green-600 dark:data-[state=active]:text-green-400 data-[state=active]:shadow-none"
                            >
                                Activos
                            </TabsTrigger>
                            <TabsTrigger
                                value="inactive"
                                className="text-xs px-3 data-[state=active]:bg-red-500/15 data-[state=active]:text-red-600 dark:data-[state=active]:text-red-400 data-[state=active]:shadow-none"
                            >
                                Inactivos
                            </TabsTrigger>
                            <TabsTrigger value="all" className="text-xs px-3">
                                Todos
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="h-full flex-1 flex-col space-y-8 md:flex"
                >
                    <DataTable<Device, any>
                        columns={columns({ onEdit, onToggleStatus, onViewDetail, onShowQr })}
                        data={data}
                        pageCount={pageCount}
                        rowCount={totalRows}
                        pagination={pagination}
                        onPaginationChange={setPagination}
                        sorting={sorting}
                        onSortingChange={setSorting}
                        columnFilters={columnFilters}
                        onColumnFiltersChange={setColumnFilters}
                        isLoading={isLoading}
                    />
                </motion.div>
                <DeviceModal
                    open={open}
                    onOpenChange={handleModalClose}
                    initialData={deviceToEdit}
                    onSuccess={handleSuccess}
                />

                <DeviceDetailModal
                    isOpen={detailOpen}
                    onClose={() => setDetailOpen(false)}
                    data={deviceDetail}
                    loading={detailLoading}
                />

                <AlertModal
                    isOpen={!!deviceToToggle}
                    onClose={() => setDeviceToToggle(null)}
                    onConfirm={confirmToggleStatus}
                    loading={loading}
                    title={deviceToToggle?.status ? '¿Deshabilitar dispositivo?' : '¿Habilitar dispositivo?'}
                    description={deviceToToggle?.status
                        ? 'El dispositivo será marcado como inactivo y dejará de operar.'
                        : 'El dispositivo será marcado como activo y volverá a operar.'
                    }
                    confirmLabel={deviceToToggle?.status ? 'Deshabilitar' : 'Habilitar'}
                />

                <DeviceQrModal
                    isOpen={qrOpen}
                    onClose={() => {
                        setQrOpen(false)
                        setDeviceToQr(null)
                    }}
                    device={deviceToQr}
                />

                <DeviceImportModal
                    isOpen={importOpen}
                    onClose={() => setImportOpen(false)}
                    onSuccess={handleSuccess}
                />
                <DeviceExportModal
                    isOpen={exportModalOpen}
                    onClose={() => setExportModalOpen(false)}
                    onExport={handleExport}
                    exporting={exporting}
                />
            </LayoutBody>
        </Layout>
    )
}
