import { describe, expect, test } from 'vitest'

import { formatShortAge } from './format-ago'

describe('formatShortAge', () => {
    const now = Date.UTC(2026, 0, 10)
    const ago = (seconds: number) => formatShortAge(new Date(now - seconds * 1000), now)

    test('usa la unidad más grande que corresponde', () => {
        expect([ago(8), ago(720), ago(7200), ago(259200)]).toEqual(['8 s', '12 min', '2 h', '3 d'])
    })

    test('sin fecha válida o sin señal no inventa', () => {
        expect(formatShortAge(new Date('nada'), now)).toBe('—')
        expect(formatShortAge(new Date('0001-01-01T00:00:00Z'), now)).toBe('—')
    })
})
