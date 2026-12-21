import { describe, expect, test } from 'bun:test'

import type { SideLink } from '@/data/sidelinks'
import { withPendingBadge } from './pending-badge'

const link = (href: string, sub?: SideLink['sub']) => ({ title: href, label: '', href, icon: null, sub }) as unknown as SideLink

describe('withPendingBadge', () => {
    test('sin pendientes deja los enlaces igual', () => {
        const links = [link('/maps')]
        expect(withPendingBadge(links, 0)).toBe(links)
    })

    test('marca el enlace de eventos', () => {
        const [maps, events] = withPendingBadge([link('/maps'), link('/alarm-events')], 3)
        expect(maps.label).toBe('')
        expect(events.label).toBe('3')
    })

    test('marca el subenlace de eventos y deja el grupo igual', () => {
        const [group] = withPendingBadge([link('/my-alarms', [link('/geocercas'), link('/alarm-events')] as never)], 150)
        expect(group.sub?.[1].label).toBe('99+')
        expect(group.sub?.[0].label).toBe('')
    })
})
