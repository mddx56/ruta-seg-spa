import { createAlarmRule, deleteAlarmRule, updateAlarmRule } from '@/services/alarm-rule-service'
import { ALL_DAYS_MASK, type AlarmRule, type RuleTypeCode } from '@/types/alarm-rules'

export interface GeofenceAlerts {
    enter: boolean
    exit: boolean
    imeis: string[]
}

const ALERT_KINDS: ReadonlyArray<{ code: RuleTypeCode; key: 'enter' | 'exit'; suffix: string }> = [
    { code: 'GEOFENCE_ENTER', key: 'enter', suffix: 'Entrada' },
    { code: 'GEOFENCE_EXIT', key: 'exit', suffix: 'Salida' },
]

export function alertsOf(geofenceId: string | undefined, rules: AlarmRule[]): GeofenceAlerts {
    const own = geofenceId ? rules.filter((rule) => rule.geofence_id === geofenceId) : []
    const enterRule = own.find((rule) => rule.notification_type_code === 'GEOFENCE_ENTER')
    const exitRule = own.find((rule) => rule.notification_type_code === 'GEOFENCE_EXIT')
    return {
        enter: !!enterRule,
        exit: !!exitRule,
        imeis: enterRule?.device_imeis ?? exitRule?.device_imeis ?? [],
    }
}

function sameSet(a: string[], b: string[]): boolean {
    return a.length === b.length && a.every((item) => b.includes(item))
}

/** Deja las reglas de entrada y salida de la geocerca como las pidió el formulario: crea, actualiza o borra. */
export async function syncGeofenceRules(geofenceId: string, geofenceName: string, desired: GeofenceAlerts, rules: AlarmRule[]) {
    for (const kind of ALERT_KINDS) {
        const existing = rules.find((rule) => rule.geofence_id === geofenceId && rule.notification_type_code === kind.code)
        const wanted = desired[kind.key]
        const name = `${geofenceName} · ${kind.suffix}`

        if (wanted && !existing) {
            await createAlarmRule({
                name,
                notification_type_code: kind.code,
                device_imeis: desired.imeis,
                geofence_id: geofenceId,
                days_of_week: ALL_DAYS_MASK,
            })
        } else if (wanted && existing && (existing.name !== name || !sameSet(existing.device_imeis, desired.imeis))) {
            await updateAlarmRule(existing.id, {
                name,
                notification_type_code: kind.code,
                device_imeis: desired.imeis,
                geofence_id: geofenceId,
                time_start: existing.time_start,
                time_end: existing.time_end,
                days_of_week: existing.days_of_week,
                is_active: existing.is_active,
            })
        } else if (!wanted && existing) {
            await deleteAlarmRule(existing.id)
        }
    }
}
