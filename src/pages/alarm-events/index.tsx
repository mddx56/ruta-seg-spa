import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { BellOff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'react-hot-toast'

import { FormDialog } from '@/components/custom/form-dialog'
import { ClientCollection } from '@/components/data-view/client-collection'
import { ColumnVisibility } from '@/components/data-view/column-visibility'
import { DataToolbar, ToolbarSection } from '@/components/data-view/data-toolbar'
import { DataPage } from '@/components/data-view/data-page'
import { EmptyState } from '@/components/data-view/empty-state'
import { RowMenu } from '@/components/data-view/row-menu'
import { SearchInput } from '@/components/data-view/search-input'
import { SegmentedFilter } from '@/components/data-view/segmented-filter'
import { SortableHeader } from '@/components/data-view/sortable-header'
import { useViewMode } from '@/components/data-view/use-view-mode'
import { Card } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { getErrorMessage } from '@/lib/api-error'
import { P } from '@/lib/permissions'
import { getAlarmEvents, resolveAlarmEvent } from '@/services/alarm-event-service'
import { useSeesWholeTenant } from '@/hooks/use-access'
import { useFocusVehicle } from '@/hooks/use-focus-vehicle'
import { useEndUserView } from '@/pages/maps/lib/use-end-user-view'
import { RULE_TYPE_LABELS } from '@/types/alarm-rules'
import type { AlarmEvent } from '@/types/alarm-events'
import { ALARM_LEVELS, LEVEL_PLURAL_LABELS, levelOf, type AlarmLevel } from '@/lib/alarm-level'
import { EndUserEventTools } from './components/end-user-event-tools'
import { EventLocationDialog } from './components/event-location-dialog'
import {
    EventStatusBadge,
    EventTypeBadge,
    describeEvent,
    eventMenuItems,
    formatEventTime,
    type EventActions,
} from './components/event-row'

type StatusFilter = 'pending' | 'resolved' | 'all'

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pendientes' },
    { value: 'resolved', label: 'Resueltos' },
    { value: 'all', label: 'Todos' },
] as const

type SeverityFilter = 'all' | AlarmLevel

const SEVERITY_OPTIONS = [
    { value: 'all', label: 'Todas' },
    ...ALARM_LEVELS.map((level) => ({ value: level, label: LEVEL_PLURAL_LABELS[level] })),
] as const

const ALL_TYPES = 'all'
const NOTES_MAX_LENGTH = 500

function EventCard({ event, actions }: { event: AlarmEvent; actions: EventActions }) {
    return (
        <Card className="space-y-2 p-3">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-1">
                    <EventTypeBadge event={event} />
                    <p className="truncate text-sm font-medium">{event.placa || event.imei}</p>
                    <p className="text-xs text-muted-foreground">{describeEvent(event)}</p>
                    <p className="text-xs text-muted-foreground">{formatEventTime(event.occurred_at)}</p>
                </div>
                <RowMenu items={eventMenuItems(event, actions)} compact />
            </div>
            <EventStatusBadge event={event} />
        </Card>
    )
}

function EventCardSkeleton() {
    return (
        <Card className="space-y-2 p-3">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-36" />
        </Card>
    )
}

export default function AlarmEventsPage() {
    const queryClient = useQueryClient()
    const isAdmin = useSeesWholeTenant(P.alarms.rules)
    const endUser = useEndUserView()
    const focusVehicle = useFocusVehicle()
    const [search, setSearch] = useState('')
    const [mode] = useViewMode('alarm-events', 'lista')
    const [status, setStatus] = useState<StatusFilter>('pending')
    const [typeCode, setTypeCode] = useState(ALL_TYPES)
    const [severity, setSeverity] = useState<SeverityFilter>('all')
    const [locating, setLocating] = useState<AlarmEvent | null>(null)
    const [resolving, setResolving] = useState<AlarmEvent | null>(null)
    const [notes, setNotes] = useState('')

    const { data, isLoading, isFetching, refetch } = useQuery({
        queryKey: ['alarm-events', status, typeCode],
        queryFn: () =>
            getAlarmEvents({
                type_code: typeCode === ALL_TYPES ? undefined : typeCode,
                resolved: status === 'all' ? undefined : status === 'resolved',
            }),
        refetchInterval: 30_000,
    })

    const resolve = useMutation({
        mutationFn: ({ event, text }: { event: AlarmEvent; text: string }) => resolveAlarmEvent(event.id, text),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['alarm-events'] })
            toast.success('Evento resuelto.')
            setResolving(null)
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    })

    const actions = useMemo<EventActions>(
        () => ({
            onLocate: setLocating,
            onShowVehicle: endUser ? focusVehicle : undefined,
            onResolve: (event) => {
                setNotes('')
                setResolving(event)
            },
        }),
        [endUser, focusVehicle],
    )

    const columns = useMemo<ColumnDef<AlarmEvent>[]>(
        () => [
            {
                accessorKey: 'occurred_at',
                header: ({ column }) => <SortableHeader column={column} title="Fecha" />,
                cell: ({ row }) => <span className="whitespace-nowrap text-sm">{formatEventTime(row.original.occurred_at)}</span>,
                enableHiding: false,
            },
            {
                id: 'type',
                header: 'Tipo',
                cell: ({ row }) => <EventTypeBadge event={row.original} />,
                enableSorting: false,
                meta: { label: 'Tipo' },
            },
            {
                id: 'vehicle',
                header: 'Vehículo',
                cell: ({ row }) => <span className="font-medium">{row.original.placa || row.original.imei}</span>,
                enableSorting: false,
                meta: { label: 'Vehículo' },
            },
            {
                id: 'detail',
                header: 'Detalle',
                cell: ({ row }) => <span className="text-sm text-muted-foreground">{describeEvent(row.original)}</span>,
                enableSorting: false,
                meta: { label: 'Detalle' },
            },
            {
                id: 'status',
                header: 'Estado',
                cell: ({ row }) => <EventStatusBadge event={row.original} />,
                enableSorting: false,
                meta: { label: 'Estado' },
            },
            {
                id: 'actions',
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <RowMenu items={eventMenuItems(row.original, actions)} />,
                enableHiding: false,
                enableSorting: false,
                meta: { className: 'w-[70px]' },
            },
        ],
        [actions],
    )

    const items = data?.data?.items
    const events = useMemo(
        () => (endUser && severity !== 'all' ? items?.filter((event) => levelOf(event) === severity) : items),
        [items, endUser, severity],
    )

    return (
        <DataPage
            title={isAdmin ? 'Historial de eventos' : 'Mis eventos'}
            description="Lo que detectaron las reglas: velocidad, geocercas y horarios. Se muestran los últimos 100."
        >
            {endUser && <EndUserEventTools />}

            <DataToolbar onRefresh={() => refetch()} isRefreshing={isFetching}>
                <ToolbarSection grow>
                    <SearchInput bare value={search} onSearch={setSearch} placeholder="Buscar placa o detalle" label="Buscar eventos" />
                </ToolbarSection>
                <ToolbarSection>
                    <SegmentedFilter label="Estado" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
                </ToolbarSection>
                {endUser && (
                    <ToolbarSection>
                        <SegmentedFilter label="Severidad" options={SEVERITY_OPTIONS} value={severity} onChange={setSeverity} />
                    </ToolbarSection>
                )}
                <ToolbarSection>
                    <Select value={typeCode} onValueChange={setTypeCode}>
                        <SelectTrigger className="h-8 w-[200px] border-0 shadow-none" aria-label="Tipo de evento">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL_TYPES}>Todos los tipos</SelectItem>
                            {Object.entries(RULE_TYPE_LABELS).map(([code, label]) => (
                                <SelectItem key={code} value={code}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </ToolbarSection>
            </DataToolbar>

            <ClientCollection
                tableId="alarm-events"
                data={events}
                columns={columns}
                getRowId={(event) => event.id}
                mode={mode}
                isLoading={isLoading}
                isFetching={isFetching}
                search={search}
                searchText={(event) => `${event.placa ?? ''} ${event.imei} ${describeEvent(event)} ${event.type_name}`}
                renderCard={(event) => <EventCard event={event} actions={actions} />}
                cardSkeleton={<EventCardSkeleton />}
                onRowClick={setLocating}
                empty={
                    <EmptyState
                        icon={BellOff}
                        title="Sin eventos"
                        description="Cuando una regla se cumpla, el evento aparecerá aquí."
                    />
                }
            />

            <EventLocationDialog event={locating} onClose={() => setLocating(null)} />

            <FormDialog
                title="Marcar como resuelto"
                description="Puedes dejar una nota de lo que se hizo."
                isOpen={!!resolving}
                onClose={() => setResolving(null)}
                onConfirm={() => resolving && resolve.mutate({ event: resolving, text: notes.trim() })}
                confirmLabel="Resolver"
                loading={resolve.isPending}
                size="sm"
            >
                <Textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    rows={3}
                    maxLength={NOTES_MAX_LENGTH}
                    placeholder="Nota (opcional)"
                    aria-label="Nota"
                />
            </FormDialog>
        </DataPage>
    )
}
