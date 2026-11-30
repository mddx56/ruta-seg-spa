import { Pause, Pencil, Play, Trash2 } from 'lucide-react'

import { RowMenu, type RowMenuItem } from '@/components/data-view/row-menu'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { RULE_TYPE_LABELS, WEEK_DAYS, ALL_DAYS_MASK, type AlarmRule } from '@/types/alarm-rules'

export interface RuleActions {
    onEdit: (rule: AlarmRule) => void
    onToggle: (rule: AlarmRule) => void
    onDelete: (rule: AlarmRule) => void
}

export function ruleMenuItems(rule: AlarmRule, actions: RuleActions): RowMenuItem[] {
    return [
        { label: 'Editar', icon: Pencil, onSelect: () => actions.onEdit(rule) },
        { label: rule.is_active ? 'Pausar' : 'Activar', icon: rule.is_active ? Pause : Play, onSelect: () => actions.onToggle(rule) },
        { label: 'Eliminar', icon: Trash2, onSelect: () => actions.onDelete(rule), destructive: true, separated: true },
    ]
}

export function describeCondition(rule: AlarmRule): string {
    switch (rule.notification_type_code) {
        case 'SPEED_EXCEEDED':
            return `Más de ${rule.speed_limit} km/h`
        case 'GEOFENCE_ENTER':
            return `Entrar a ${rule.geofence_name ?? 'la geocerca'}`
        case 'GEOFENCE_EXIT':
            return `Salir de ${rule.geofence_name ?? 'la geocerca'}`
        case 'OUT_OF_SCHEDULE':
            return `Moverse fuera de ${rule.time_start}–${rule.time_end}`
    }
}

export function describeSchedule(rule: AlarmRule): string {
    const days =
        rule.days_of_week === ALL_DAYS_MASK
            ? 'Todos los días'
            : WEEK_DAYS.filter((day) => (rule.days_of_week & day.bit) !== 0)
                  .map((day) => day.short)
                  .join(' ')
    if (rule.notification_type_code === 'OUT_OF_SCHEDULE' || !rule.time_start) return days
    return `${days} · ${rule.time_start}–${rule.time_end}`
}

export function describeDevices(rule: AlarmRule): string {
    return rule.device_imeis.length === 0 ? 'Toda la flota' : `${rule.device_imeis.length} vehículos`
}

export function RuleStatusBadge({ active }: { active: boolean }) {
    return <Badge variant={active ? 'secondary' : 'outline'}>{active ? 'Activa' : 'Pausada'}</Badge>
}

export function RuleCard({ rule, actions }: { rule: AlarmRule; actions: RuleActions }) {
    return (
        <Card className="p-3">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-medium">{rule.name}</p>
                    <p className="text-xs text-muted-foreground">{RULE_TYPE_LABELS[rule.notification_type_code]}</p>
                    <p className="text-xs">{describeCondition(rule)}</p>
                    <p className="text-xs text-muted-foreground">
                        {describeSchedule(rule)} · {describeDevices(rule)}
                    </p>
                    <RuleStatusBadge active={rule.is_active} />
                </div>
                <RowMenu items={ruleMenuItems(rule, actions)} compact />
            </div>
        </Card>
    )
}

export function RuleCardSkeleton() {
    return (
        <Card className="space-y-2 p-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-40" />
        </Card>
    )
}
