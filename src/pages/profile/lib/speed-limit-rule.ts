import { ALL_DAYS_MASK, type AlarmRule, type AlarmRuleInput } from '@/types/alarm-rules'

export const SPEED_RULE_NAME = 'Límite de velocidad'
export const MAX_SPEED_KMH = 300

export function findSpeedRule(rules: AlarmRule[]): AlarmRule | undefined {
    return rules.find((rule) => rule.notification_type_code === 'SPEED_EXCEEDED' && rule.name === SPEED_RULE_NAME)
}

export function parseSpeedLimit(value: string): number | null {
    const limit = Number(value)
    return value.trim() !== '' && Number.isInteger(limit) && limit >= 1 && limit <= MAX_SPEED_KMH ? limit : null
}

export function speedRuleInput(limit: number, deviceImeis: string[], current?: AlarmRule): AlarmRuleInput {
    return {
        name: SPEED_RULE_NAME,
        notification_type_code: 'SPEED_EXCEEDED',
        device_imeis: current?.device_imeis ?? deviceImeis,
        speed_limit: limit,
        geofence_id: null,
        time_start: current?.time_start ?? null,
        time_end: current?.time_end ?? null,
        days_of_week: current?.days_of_week ?? ALL_DAYS_MASK,
        is_active: current?.is_active ?? true,
    }
}
