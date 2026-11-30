import { FormDialog } from '@/components/custom/form-dialog'
import { Badge } from '@/components/ui/badge'
import { Device } from '@/types/schemas'

interface DeviceDetailData extends Device {
    active_vehicle?: {
        id: string
        placa: string
        description: string
        year?: number
        km_liter?: number
        status?: boolean
        user?: {
            id: string
            name: string
            email: string
        }
        model?: {
            id: string
            name: string
            make?: {
                id: string
                name: string
            }
        }
    }
    groups?: {
        id: string
        name: string
        owner?: {
            id: string
            name: string
            email: string
        }
    }[]
}

interface DeviceDetailModalProps {
    isOpen: boolean
    onClose: () => void
    data: DeviceDetailData | null
    loading?: boolean
}

export const DeviceDetailModal: React.FC<DeviceDetailModalProps> = ({
    isOpen,
    onClose,
    data,
    loading
}) => {
    return (
        <FormDialog
            title="Detalle del Dispositivo"
            description="Información de hardware y configuración asignada."
            isOpen={isOpen}
            onClose={onClose}
            size="md"
        >
            {loading && !data ? (
                <div className="py-12 flex justify-center">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                </div>
            ) : data ? (
                <div className="space-y-8">
                        <div>
                            <h4 className="text-sm font-medium mb-3">Hardware & SIM</h4>
                            <div className="rounded-md border bg-card text-card-foreground shadow-sm">
                                <dl className="divide-y text-sm">
                                    <div className="flex justify-between px-4 py-3">
                                        <dt className="text-muted-foreground w-1/3">IMEI</dt>
                                        <dd className="font-medium text-right w-2/3">{data.imei}</dd>
                                    </div>

                                    <div className="flex justify-between px-4 py-3 items-center">
                                        <dt className="text-muted-foreground w-1/3">Estado</dt>
                                        <dd className="text-right w-2/3">
                                            {data.status ? (
                                                <Badge variant="outline" className="text-green-600 bg-green-50 outline-green-200 font-normal">Activo</Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-muted-foreground font-normal">Inactivo</Badge>
                                            )}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between px-4 py-3">
                                        <dt className="text-muted-foreground w-1/3">Proveedor SIM</dt>
                                        <dd className="font-medium text-right w-2/3">{data.sim_provider || 'N/D'}</dd>
                                    </div>
                                    <div className="flex justify-between px-4 py-3">
                                        <dt className="text-muted-foreground w-1/3">Teléfono SIM</dt>
                                        <dd className="font-medium text-right w-2/3">{data.sim_phone_number || 'N/D'}</dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                        <div>
                            <h4 className="text-sm font-medium mb-3">Vehículo Asignado</h4>
                            <div className="rounded-md border bg-card text-card-foreground shadow-sm">
                                {data.active_vehicle ? (
                                    <dl className="divide-y text-sm">
                                        <div className="flex justify-between px-4 py-3">
                                            <dt className="text-muted-foreground w-1/3">Placa</dt>
                                            <dd className="font-medium text-right w-2/3">{data.active_vehicle.placa}</dd>
                                        </div>
                                        <div className="flex justify-between px-4 py-3">
                                            <dt className="text-muted-foreground w-1/3">Vehículo</dt>
                                            <dd className="font-medium text-right w-2/3">{data.active_vehicle.model?.make?.name} {data.active_vehicle.model?.name} ({data.active_vehicle.year || 'N/D'})</dd>
                                        </div>
                                        {data.active_vehicle.user && (
                                            <div className="flex justify-between px-4 py-3">
                                                <dt className="text-muted-foreground w-1/3">Propietario</dt>
                                                <dd className="font-medium text-right w-2/3">{data.active_vehicle.user.name}</dd>
                                            </div>
                                        )}
                                    </dl>
                                ) : (
                                    <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                                        Ningún vehículo asignado al momento.
                                    </div>
                                )}
                            </div>
                        </div>
                        {data.groups && data.groups.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium mb-3">Grupos de Monitoreo</h4>
                                <div className="rounded-md border shadow-sm divide-y text-sm bg-card text-card-foreground">
                                    {data.groups.map(group => (
                                        <div key={group.id} className="flex justify-between px-4 py-3">
                                            <span className="font-medium">{group.name}</span>
                                            {group.owner && (
                                                <span className="text-muted-foreground">Resp: {group.owner.name}</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                </div>
            ) : null}
        </FormDialog>
    )
}
