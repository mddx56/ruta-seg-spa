export type RuleTypeCode = 'SPEED_EXCEEDED' | 'GEOFENCE_ENTER' | 'GEOFENCE_EXIT' | 'OUT_OF_SCHEDULE'

export interface RuleType {
    code: RuleTypeCode
    name: string
    description?: string
    level: 'info' | 'warning' | 'critical'
}

export interface AlarmRule {
    id: string
    name: string
    notification_type_code: RuleTypeCode
    device_imeis: string[]
    speed_limit: number | null
    geofence_id: string | null
    geofence_name?: string
    time_start: string | null
    time_end: string | null
    days_of_week: number
    is_active: boolean
    created_by_id: string
    created_at: string
}

export interface AlarmRuleInput {
    name: string
    notification_type_code: RuleTypeCode
    device_imeis: string[]
    speed_limit?: number | null
    geofence_id?: string | null
    time_start?: string | null
    time_end?: string | null
    days_of_week: number
    is_active?: boolean
}

export const ALL_DAYS_MASK = 127

export const WEEK_DAYS = [
    { bit: 1, short: 'L', label: 'Lunes' },
    { bit: 2, short: 'M', label: 'Martes' },
    { bit: 4, short: 'X', label: 'Miércoles' },
    { bit: 8, short: 'J', label: 'Jueves' },
    { bit: 16, short: 'V', label: 'Viernes' },
    { bit: 32, short: 'S', label: 'Sábado' },
    { bit: 64, short: 'D', label: 'Domingo' },
] as const

export const RULE_TYPE_LABELS: Record<RuleTypeCode, string> = {
    SPEED_EXCEEDED: 'Exceso de velocidad',
    GEOFENCE_ENTER: 'Entrada a geocerca',
    GEOFENCE_EXIT: 'Salida de geocerca',
    OUT_OF_SCHEDULE: 'Movimiento fuera de horario',
}
