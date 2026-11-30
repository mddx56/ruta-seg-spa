import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { BellRing, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'react-hot-toast'

import { AlertModal } from '@/components/custom/alert-modal'
import { ClientCollection } from '@/components/data-view/client-collection'
import { ColumnVisibility } from '@/components/data-view/column-visibility'
import { DataPage } from '@/components/data-view/data-page'
import { EmptyState } from '@/components/data-view/empty-state'
import { RowMenu } from '@/components/data-view/row-menu'
import { SimpleToolbar } from '@/components/data-view/simple-toolbar'
import { SortableHeader } from '@/components/data-view/sortable-header'
import { useViewMode } from '@/components/data-view/use-view-mode'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/api-error'
import { isAdminRole } from '@/lib/roles'
import {
    createAlarmRule,
    deleteAlarmRule,
    getAlarmRules,
    getRuleTypes,
    toggleAlarmRule,
    updateAlarmRule,
} from '@/services/alarm-rule-service'
import { getGeofences } from '@/services/geofence-service'
import { useAuthStore } from '@/stores/auth-store'
import { RULE_TYPE_LABELS, type AlarmRule } from '@/types/alarm-rules'
import {
    RuleCard,
    RuleCardSkeleton,
    RuleStatusBadge,
    describeCondition,
    describeDevices,
    describeSchedule,
    ruleMenuItems,
    type RuleActions,
} from './components/rule-card'
import { RuleModal } from './components/rule-modal'

type Dialog = { type: 'form'; rule?: AlarmRule } | { type: 'delete'; rule: AlarmRule } | null

export default function AlarmRulesPage() {
    const queryClient = useQueryClient()
    const isAdmin = isAdminRole(useAuthStore((state) => state.user?.role))
    const [search, setSearch] = useState('')
    const [mode, setMode] = useViewMode('alarm-rules', 'tarjetas')
    const [dialog, setDialog] = useState<Dialog>(null)

    const rulesQuery = useQuery({ queryKey: ['alarm-rules'], queryFn: getAlarmRules })
    const typesQuery = useQuery({ queryKey: ['alarm-rule-types'], queryFn: getRuleTypes, staleTime: Infinity })
    const geofencesQuery = useQuery({ queryKey: ['geofences', 'active'], queryFn: () => getGeofences(false) })

    const refresh = () => queryClient.invalidateQueries({ queryKey: ['alarm-rules'] })

    const save = useMutation({
        mutationFn: ({ rule, values }: { rule?: AlarmRule; values: Parameters<typeof createAlarmRule>[0] }) =>
            rule ? updateAlarmRule(rule.id, values) : createAlarmRule(values),
        onSuccess: (_response, { rule }) => {
            refresh()
            toast.success(rule ? 'Regla actualizada.' : 'Regla creada.')
        },
    })

    const toggle = useMutation({
        mutationFn: (rule: AlarmRule) => toggleAlarmRule(rule.id),
        onSuccess: (_response, rule) => {
            refresh()
            toast.success(rule.is_active ? 'Regla pausada.' : 'Regla activada.')
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    })

    const destroy = useMutation({
        mutationFn: (rule: AlarmRule) => deleteAlarmRule(rule.id),
        onSuccess: () => {
            refresh()
            toast.success('Regla eliminada.')
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    })

    const closeDialog = () => setDialog(null)

    const actions = useMemo<RuleActions>(
        () => ({
            onEdit: (rule) => setDialog({ type: 'form', rule }),
            onToggle: (rule) => toggle.mutate(rule),
            onDelete: (rule) => setDialog({ type: 'delete', rule }),
        }),
        [toggle],
    )

    const columns = useMemo<ColumnDef<AlarmRule>[]>(
        () => [
            {
                accessorKey: 'name',
                header: ({ column }) => <SortableHeader column={column} title="Regla" />,
                cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
                enableHiding: false,
            },
            {
                id: 'type',
                header: 'Tipo',
                cell: ({ row }) => <span className="text-sm">{RULE_TYPE_LABELS[row.original.notification_type_code]}</span>,
                enableSorting: false,
                meta: { label: 'Tipo' },
            },
            {
                id: 'condition',
                header: 'Condición',
                cell: ({ row }) => <span className="text-sm text-muted-foreground">{describeCondition(row.original)}</span>,
                enableSorting: false,
                meta: { label: 'Condición' },
            },
            {
                id: 'schedule',
                header: 'Cuándo',
                cell: ({ row }) => <span className="text-sm text-muted-foreground">{describeSchedule(row.original)}</span>,
                enableSorting: false,
                meta: { label: 'Cuándo' },
            },
            {
                id: 'devices',
                header: 'Vehículos',
                cell: ({ row }) => <span className="text-sm">{describeDevices(row.original)}</span>,
                enableSorting: false,
                meta: { label: 'Vehículos' },
            },
            {
                id: 'status',
                header: 'Estado',
                cell: ({ row }) => <RuleStatusBadge active={row.original.is_active} />,
                enableSorting: false,
                meta: { label: 'Estado' },
            },
            {
                id: 'actions',
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <RowMenu items={ruleMenuItems(row.original, actions)} />,
                enableHiding: false,
                enableSorting: false,
                meta: { className: 'w-[70px]' },
            },
        ],
        [actions],
    )

    const hasSearch = search.trim() !== ''
    const editing = dialog?.type === 'form' ? dialog.rule : undefined
    const deleting = dialog?.type === 'delete' ? dialog.rule : undefined

    return (
        <DataPage
            title={isAdmin ? 'Reglas de alarma' : 'Mis reglas'}
            description="Cuándo se genera un evento y se avisa: exceso de velocidad, geocercas y horarios."
        >
            <SimpleToolbar
                search={search}
                onSearch={setSearch}
                searchPlaceholder="Buscar regla"
                searchLabel="Buscar reglas"
                total={rulesQuery.data?.data?.length}
                singular="regla"
                plural="reglas"
                mode={mode}
                onModeChange={setMode}
                addLabel="Nueva regla"
                onAdd={() => setDialog({ type: 'form' })}
                onRefresh={() => rulesQuery.refetch()}
                isRefreshing={rulesQuery.isFetching}
            />

            <ClientCollection
                tableId="alarm-rules"
                data={rulesQuery.data?.data}
                columns={columns}
                getRowId={(rule) => rule.id}
                mode={mode}
                isLoading={rulesQuery.isLoading}
                isFetching={rulesQuery.isFetching}
                search={search}
                searchText={(rule) => `${rule.name} ${RULE_TYPE_LABELS[rule.notification_type_code]} ${rule.geofence_name ?? ''}`}
                renderCard={(rule) => <RuleCard rule={rule} actions={actions} />}
                cardSkeleton={<RuleCardSkeleton />}
                onRowClick={(rule) => setDialog({ type: 'form', rule })}
                empty={
                    <EmptyState
                        icon={BellRing}
                        title={hasSearch ? 'Ninguna regla coincide' : 'Todavía no hay reglas'}
                        description={hasSearch ? 'Prueba con otra búsqueda.' : 'Crea la primera para empezar a recibir avisos.'}
                        action={
                            hasSearch ? (
                                <Button variant="outline" onClick={() => setSearch('')}>
                                    Limpiar búsqueda
                                </Button>
                            ) : (
                                <Button onClick={() => setDialog({ type: 'form' })}>
                                    <Plus className="mr-2 h-4 w-4" /> Nueva regla
                                </Button>
                            )
                        }
                    />
                }
            />

            <RuleModal
                isOpen={dialog?.type === 'form'}
                onClose={closeDialog}
                rule={editing ?? null}
                types={typesQuery.data?.data ?? []}
                geofences={geofencesQuery.data?.data ?? []}
                requireDevices={!isAdmin}
                loading={save.isPending}
                onConfirm={async (values) => {
                    await save.mutateAsync({ rule: editing, values })
                    closeDialog()
                }}
            />

            <AlertModal
                isOpen={dialog?.type === 'delete'}
                onClose={closeDialog}
                onConfirm={() => deleting && destroy.mutate(deleting, { onSettled: closeDialog })}
                loading={destroy.isPending}
                title="¿Eliminar esta regla?"
                description="Dejará de generar eventos. Los eventos ya registrados se conservan."
                confirmLabel="Eliminar"
            />
        </DataPage>
    )
}
