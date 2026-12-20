import { describe, expect, test } from 'bun:test'

import { countByLevel, levelOf } from '@/lib/alarm-level'

describe('levelOf', () => {
    test('un nivel vacío cuenta como informativo', () => {
        expect(levelOf({ level: '' })).toBe('info')
        expect(levelOf({ level: 'critical' })).toBe('critical')
    })
})

describe('countByLevel', () => {
    test('cuenta por severidad', () => {
        const counts = countByLevel([{ level: 'critical' }, { level: 'warning' }, { level: 'warning' }, { level: '' }])
        expect(counts).toEqual({ critical: 1, warning: 2, info: 1 })
    })
})
