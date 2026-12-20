import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { MapPinned, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

import { AlertModal } from '@/components/custom/alert-modal'
import { ClientCollection } from '@/components/data-view/client-collection'
import { ColumnVisibility } from '@/components/data-view/column-visibility'
import { DataPage } from '@/components/data-view/data-page'
import { EmptyState } from '@/components/data-view/empty-state'
import { RowMenu } from '@/components/data-view/row-menu'
import { SegmentedFilter } from '@/components/data-view/segmented-filter'
import { SimpleToolbar } from '@/components/data-view/simple-toolbar'
import { SortableHeader } from '@/components/data-view/sortable-header'
import { useViewMode } from '@/components/data-view/use-view-mode'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/api-error'
import type { ImportedZone } from '@/lib/geofence-import'
import { describeGeofence } from '@/lib/geofence-shape'
import { P } from '@/lib/permissions'
import { getAlarmRules } from '@/services/alarm-rule-service'
import { createGeofence, deleteGeofence, getGeofences, toggleGeofenceStatus, updateGeofence } from '@/services/geofence-service'
import { useSeesWholeTenant } from '@/hooks/use-access'
import { useEndUserView } from '@/pages/maps/lib/use-end-user-view'
import type { Geofence } from '@/types/geofence'
import {
    GeofenceCard,
    GeofenceCardSkeleton,
    GeofenceStatusBadge,
    GeofenceSwatch,
    geofenceMenuItems,
    type GeofenceActions,
} from './components/geofence-card'
import { GeofenceModal, type GeofenceSubmission } from './components/geofence-modal'
import { LiveFleetSync, UnitsInside } from './components/units-inside'
import { ZoneFileMenu } from './components/zone-file-menu'
import { ZoneImportDialog } from './components/zone-import-dialog'
import { alertsOf, syncGeofenceRules } from './lib/sync-rules'

type Dialog = { type: 'form'; geofence?: Geofence } | { type: 'delete'; geofence: Geofence } | null
type Scope = 'active' | 'all'

const SCOPES = [
    { value: 'active', label: 'Activas' },
    { value: 'all', label: 'Todas' },
] as const

export default function GeofencesPage() {
    const queryClient = useQueryClient()
    const isAdmin = useSeesWholeTenant(P.alarms.rules)
    const endUser = useEndUserView()
    const navigate = useNavigate()
    const [search, setSearch] = useState('')
    const [mode, setMode] = useViewMode('geofences', 'tarjetas')
    const [scope, setScope] = useState<Scope>('active')
    const [dialog, setDialog] = useState<Dialog>(null)
    const [importedZones, setImportedZones] = useState<ImportedZone[] | null>(null)

    const geofencesQuery = useQuery({
        queryKey: ['geofences', scope],
        queryFn: () => getGeofences(scope === 'all'),
    })
    const rulesQuery = useQuery({
        queryKey: ['alarm-rules'],
        queryFn: getAlarmRules,
        retry: false,
    })
    const rules = useMemo(() => rulesQuery.data?.data ?? [], [rulesQuery.data])
    const geofences = geofencesQuery.data?.data

    const refresh = () => Promise.all([
        queryClient.invalidateQueries({ queryKey: ['geofences'] }),
        queryClient.invalidateQueries({ queryKey: ['alarm-rules'] }),
    ])

    const save = useMutation({
        mutationFn: async ({ target, submission }: { target?: Geofence; submission: GeofenceSubmission }) => {
            const response = target ? await updateGeofence(target.id, submission.input) : await createGeofence(submission.input)
            await syncGeofenceRules(response.data.id, submission.input.name, submission.alerts, rules)
            return response
        },
        onSuccess: (_response, { target }) => {
            refresh()
            toast.success(target ? 'Geocerca actualizada.' : 'Geocerca creada.')
        },
    })

    const toggle = useMutation({
        mutationFn: (geofence: Geofence) => toggleGeofenceStatus(geofence.id),
        onSuccess: (_response, geofence) => {
            refresh()
            toast.success(geofence.status ? 'Geocerca pausada.' : 'Geocerca reactivada.')
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    })

    const destroy = useMutation({
        mutationFn: (geofence: Geofence) => deleteGeofence(geofence.id),
        onSuccess: () => {
            refresh()
            toast.success('Geocerca eliminada.')
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    })

    const closeDialog = () => setDialog(null)

    const actions = useMemo<GeofenceActions>(
        () => ({
            canManage: true,
            onEdit: (geofence) => setDialog({ type: 'form', geofence }),
            onToggle: (geofence) => toggle.mutate(geofence),
            onDelete: (geofence) => setDialog({ type: 'delete', geofence }),
            onShowOnMap: endUser ? (geofence) => navigate(`/maps?geocerca=${geofence.id}`) : undefined,
        }),
        [toggle, endUser, navigate],
    )

    const alertCounts = useMemo(() => {
        const counts = new Map<string, number>()
        rules.forEach((rule) => rule.geofence_id && counts.set(rule.geofence_id, (counts.get(rule.geofence_id) ?? 0) + 1))
        return counts
    }, [rules])

    const columns = useMemo<ColumnDef<Geofence>[]>(
        () => [
            {
                accessorKey: 'name',
                header: ({ column }) => <SortableHeader column={column} title="Geocerca" />,
                cell: ({ row }) => (
                    <span className="flex items-center gap-3">
                        <GeofenceSwatch color={row.original.color} />
                        <span className="font-medium">{row.original.name}</span>
                    </span>
                ),
                enableHiding: false,
            },
            {
                id: 'shape',
                header: 'Forma',
                cell: ({ row }) => <span className="text-sm text-muted-foreground">{describeGeofence(row.original)}</span>,
                enableSorting: false,
                meta: { label: 'Forma' },
            },
            ...(endUser
                ? [
                      {
                          id: 'inside',
                          header: 'Dentro ahora',
                          cell: ({ row }) => <UnitsInside geofence={row.original} />,
                          enableSorting: false,
                          meta: { label: 'Dentro ahora' },
                      } satisfies ColumnDef<Geofence>,
                  ]
                : []),
            {
                id: 'alerts',
                header: 'Avisos',
                cell: ({ row }) => <span className="text-sm">{alertCounts.get(row.original.id) ?? 0}</span>,
                enableSorting: false,
                meta: { label: 'Avisos' },
            },
            {
                id: 'status',
                header: 'Estado',
                cell: ({ row }) => <GeofenceStatusBadge active={row.original.status} />,
                enableSorting: false,
                meta: { label: 'Estado' },
            },
            {
                id: 'actions',
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <RowMenu items={geofenceMenuItems(row.original, actions)} />,
                enableHiding: false,
                enableSorting: false,
                meta: { className: 'w-[70px]' },
            },
        ],
        [actions, alertCounts, endUser],
    )

    const hasSearch = search.trim() !== ''
    const editing = dialog?.type === 'form' ? dialog.geofence : undefined
    const deleting = dialog?.type === 'delete' ? dialog.geofence : undefined

    return (
        <DataPage
            title={isAdmin ? 'Geocercas' : 'Mis geocercas'}
            description="Zonas del mapa. Puedes avisar cuando un vehículo entre o salga de ellas."
            actions={<ZoneFileMenu geofences={geofences ?? []} onZonesRead={setImportedZones} />}
        >
            {endUser && <LiveFleetSync />}

            <SimpleToolbar
                search={search}
                onSearch={setSearch}
                searchPlaceholder="Buscar geocerca"
                searchLabel="Buscar geocercas"
                total={geofences?.length}
                singular="geocerca"
                plural="geocercas"
                mode={mode}
                onModeChange={setMode}
                addLabel="Nueva geocerca"
                onAdd={() => setDialog({ type: 'form' })}
                onRefresh={() => geofencesQuery.refetch()}
                isRefreshing={geofencesQuery.isFetching}
                filters={<SegmentedFilter label="Estado" options={SCOPES} value={scope} onChange={setScope} />}
            />

            <ClientCollection
                tableId="geofences"
                data={geofences}
                columns={columns}
                getRowId={(geofence) => geofence.id}
                mode={mode}
                isLoading={geofencesQuery.isLoading}
                isFetching={geofencesQuery.isFetching}
                search={search}
                searchText={(geofence) => `${geofence.name} ${geofence.description ?? ''}`}
                renderCard={(geofence) => <GeofenceCard geofence={geofence} actions={actions} showUnits={endUser} />}
                cardSkeleton={<GeofenceCardSkeleton />}
                onRowClick={(geofence) => setDialog({ type: 'form', geofence })}
                empty={
                    <EmptyState
                        icon={MapPinned}
                        title={hasSearch ? 'Ninguna geocerca coincide' : 'Todavía no hay geocercas'}
                        description={hasSearch ? 'Prueba con otra búsqueda.' : 'Dibuja la primera zona en el mapa.'}
                        action={
                            hasSearch ? (
                                <Button variant="outline" onClick={() => setSearch('')}>
                                    Limpiar búsqueda
                                </Button>
                            ) : (
                                <Button onClick={() => setDialog({ type: 'form' })}>
                                    <Plus className="mr-2 h-4 w-4" /> Nueva geocerca
                                </Button>
                            )
                        }
                    />
                }
            />

            <GeofenceModal
                isOpen={dialog?.type === 'form'}
                onClose={closeDialog}
                geofence={editing ?? null}
                others={geofences ?? []}
                initialAlerts={alertsOf(editing?.id, rules)}
                requireDevices={!isAdmin}
                loading={save.isPending}
                onConfirm={async (submission) => {
                    await save.mutateAsync({ target: editing, submission })
                    closeDialog()
                }}
            />

            <ZoneImportDialog zones={importedZones} onClose={() => setImportedZones(null)} onImported={refresh} />

            <AlertModal
                isOpen={dialog?.type === 'delete'}
                onClose={closeDialog}
                onConfirm={() => deleting && destroy.mutate(deleting, { onSettled: closeDialog })}
                loading={destroy.isPending}
                title="¿Eliminar esta geocerca?"
                description="No se puede eliminar si una ruta o una regla la usa; en ese caso, pausa la geocerca."
                confirmLabel="Eliminar"
            />
        </DataPage>
    )
}
