import { ColumnDef } from '@tanstack/react-table'
import { Device } from '@/types/schemas'
import { Button } from '@/components/custom/button'
import { Badge } from '@/components/ui/badge'
import { ArrowUpDown, MoreHorizontal, Pencil, Eye, QrCode, Calendar, Barcode, Power, ShieldCheck } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface ColumnsProps {
    onEdit: (device: Device) => void
    onToggleStatus: (device: Device) => void
    onViewDetail: (device: Device) => void
    onShowQr: (device: Device) => void
}

export const columns = ({ onEdit, onToggleStatus, onViewDetail, onShowQr }: ColumnsProps): ColumnDef<Device>[] => [

    {
        id: 'index',
        header: '#',
        cell: ({ row }) => <div className='w-[20px] font-medium'>{row.index + 1}</div>,
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: 'imei',
        header: ({ column }) => {
            return (
                <div className="flex justify-center">
                    <Button
                        variant='ghost'
                        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                    >
                        IMEI
                        <ArrowUpDown className='ml-2 h-4 w-4' />
                    </Button>
                </div>
            )
        },
        cell: ({ row }) => <div className='flex justify-center font-medium'>{row.getValue('imei')}</div>,
    },
    {
        accessorKey: 'cod_sim',
        header: () => <div className="text-center">Cód. SIM</div>,
        cell: ({ row }) => {
            const value = row.getValue('cod_sim') as string
            if (!value) return <div className='flex justify-center text-muted-foreground'>-</div>
            return (
                <div className='flex items-center justify-center gap-1.5'>
                    <Barcode size={14} className='text-muted-foreground/50 shrink-0' />
                    <span className='font-mono text-xs tracking-wider'>{value}</span>
                </div>
            )
        },
    },
    {
        accessorKey: 'sim_provider',
        header: ({ column }) => (
            <div className="flex justify-center">
                <Button
                    variant='ghost'
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Proveedor
                    <ArrowUpDown className='ml-2 h-4 w-4' />
                </Button>
            </div>
        ),
        cell: ({ row }) => <div className='flex justify-center'>{row.getValue('sim_provider') || '-'}</div>,
    },
    {
        accessorKey: 'sim_phone_number',
        header: () => <div className="text-center">Número SIM</div>,
        cell: ({ row }) => <div className='flex justify-center'>{row.getValue('sim_phone_number') || '-'}</div>,
    },
    {
        accessorKey: 'status',
        header: () => <div className="text-center">Estado</div>,
        cell: ({ row }) => {
            const isActive = row.getValue('status') as boolean
            return (
                <div className='flex justify-center'>
                    {isActive ? (
                        <Badge variant="outline" className="text-green-600 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800 font-normal text-xs">
                            Activo
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="text-red-500 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 font-normal text-xs">
                            Inactivo
                        </Badge>
                    )}
                </div>
            )
        },
    },
    {
        accessorKey: 'created_at',
        header: () => <div className="text-center">Registro</div>,
        cell: ({ row }) => {
            const dateString = (row.original as any).created_at;
            if (!dateString) return '-';
            const date = new Date(dateString);
            return (
                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-foreground/80 whitespace-nowrap">
                    <Calendar size={13} className="text-muted-foreground/40 shrink-0" />
                    <span>
                        {format(date, "dd/MM/yyyy", { locale: es })}
                        <span className="ml-1.5 text-muted-foreground font-normal">
                            {format(date, "HH:mm", { locale: es })}
                        </span>
                    </span>
                </div>
            );
        },
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const device = row.original

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant='ghost' className='h-8 w-8 p-0'>
                            <span className='sr-only'>Open menu</span>
                            <MoreHorizontal className='h-4 w-4' />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end'>
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuItem
                            onClick={() => navigator.clipboard.writeText(device.imei)}
                        >
                            Copiar IMEI
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onShowQr(device)}>
                            <QrCode className='mr-2 h-4 w-4' /> Código QR (IMEI)
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onViewDetail(device)}>
                            <Eye className='mr-2 h-4 w-4' /> Ver detalle
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onEdit(device)}>
                            <Pencil className='mr-2 h-4 w-4' /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onToggleStatus(device)}
                            className={device.status ? 'text-red-600' : 'text-green-600'}
                        >
                            {device.status ? (
                                <><Power className='mr-2 h-4 w-4' /> Deshabilitar</>
                            ) : (
                                <><ShieldCheck className='mr-2 h-4 w-4' /> Habilitar</>
                            )}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]
