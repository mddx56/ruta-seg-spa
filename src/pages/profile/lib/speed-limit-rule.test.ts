import { describe, expect, test } from 'bun:test'

import type { AlarmRule } from '@/types/alarm-rules'
import { SPEED_RULE_NAME, findSpeedRule, parseSpeedLimit, speedRuleInput } from './speed-limit-rule'

const rule = (overrides: Partial<AlarmRule>): AlarmRule => ({
    id: '1',
    name: SPEED_RULE_NAME,
    notification_type_code: 'SPEED_EXCEEDED',
    device_imeis: ['A'],
    speed_limit: 60,
    geofence_id: null,
    time_start: null,
    time_end: null,
    days_of_week: 31,
    is_active: false,
    created_by_id: 'u',
    created_at: '',
    ...overrides,
})

describe('findSpeedRule', () => {
    test('encuentra la regla propia por tipo y nombre', () => {
        const mine = rule({ id: 'mine' })
        const rules = [rule({ id: 'other', name: 'Otra' }), rule({ id: 'geo', notification_type_code: 'GEOFENCE_ENTER' }), mine]
        expect(findSpeedRule(rules)).toBe(mine)
    })

    test('sin regla devuelve undefined', () => {
        expect(findSpeedRule([])).toBeUndefined()
    })
})

describe('parseSpeedLimit', () => {
    test('acepta enteros entre 1 y 300', () => {
        expect(parseSpeedLimit('80')).toBe(80)
        expect(parseSpeedLimit('300')).toBe(300)
    })

    test('rechaza vacío, cero, decimales y excesos', () => {
        ;['', '0', '4.5', '301', 'abc'].forEach((value) => expect(parseSpeedLimit(value)).toBeNull())
    })
})

describe('speedRuleInput', () => {
    test('al crear usa todos los vehículos y todos los días', () => {
        const input = speedRuleInput(70, ['A', 'B'])
        expect(input).toMatchObject({ device_imeis: ['A', 'B'], speed_limit: 70, days_of_week: 127, is_active: true })
    })

    test('al editar conserva vehículos, días y estado', () => {
        const input = speedRuleInput(90, ['A', 'B'], rule({}))
        expect(input).toMatchObject({ device_imeis: ['A'], speed_limit: 90, days_of_week: 31, is_active: false })
    })
})
