import { MapPin, Pause, Pencil, Play, Trash2 } from 'lucide-react'

import { locationMenuItems } from '@/components/common/location-actions'
import { RowMenu, type RowMenuItem } from '@/components/data-view/row-menu'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { describeGeofence, geofenceCenter } from '@/lib/geofence-shape'
import { DEFAULT_GEOFENCE_COLOR, type Geofence } from '@/types/geofence'
import { UnitsInside } from './units-inside'

export interface GeofenceActions {
    onEdit: (geofence: Geofence) => void
    onToggle: (geofence: Geofence) => void
    onDelete: (geofence: Geofence) => void
    canManage: boolean
    onShowOnMap?: (geofence: Geofence) => void
}

export function geofenceMenuItems(geofence: Geofence, actions: GeofenceActions): RowMenuItem[] {
    return [
        { label: 'Editar', icon: Pencil, onSelect: () => actions.onEdit(geofence) },
        {
            label: geofence.status ? 'Pausar' : 'Reactivar',
            icon: geofence.status ? Pause : Play,
            onSelect: () => actions.onToggle(geofence),
        },
        { label: 'Ver en el monitoreo', icon: MapPin, onSelect: () => actions.onShowOnMap?.(geofence), hidden: !actions.onShowOnMap },
        ...locationMenuItems(geofenceCenter(geofence), geofence.name),
        { label: 'Eliminar', icon: Trash2, onSelect: () => actions.onDelete(geofence), destructive: true, separated: true, hidden: !actions.canManage },
    ]
}

export function GeofenceSwatch({ color, className }: { color?: string; className?: string }) {
    return <span className={className ?? 'h-4 w-4 shrink-0 rounded-sm border'} style={{ backgroundColor: color ?? DEFAULT_GEOFENCE_COLOR }} />
}

export function GeofenceStatusBadge({ active }: { active: boolean }) {
    return <Badge variant={active ? 'secondary' : 'outline'}>{active ? 'Activa' : 'Pausada'}</Badge>
}

interface GeofenceCardProps {
    geofence: Geofence
    actions: GeofenceActions
    showUnits?: boolean
}

export function GeofenceCard({ geofence, actions, showUnits }: GeofenceCardProps) {
    return (
        <Card className="overflow-hidden">
            <GeofenceSwatch color={geofence.color} className="block h-2 w-full" />
            <div className="flex items-start justify-between gap-2 p-3">
                <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-medium">{geofence.name}</p>
                    <p className="text-xs text-muted-foreground">{describeGeofence(geofence)}</p>
                    {showUnits && <UnitsInside geofence={geofence} />}
                    <GeofenceStatusBadge active={geofence.status} />
                </div>
                <RowMenu items={geofenceMenuItems(geofence, actions)} compact />
            </div>
        </Card>
    )
}

export function GeofenceCardSkeleton() {
    return (
        <Card className="overflow-hidden">
            <Skeleton className="h-2 w-full rounded-none" />
            <div className="space-y-2 p-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
            </div>
        </Card>
    )
}
