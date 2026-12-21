import type { SideLink } from '@/data/sidelinks'

const EVENTS_HREF = '/alarm-events'
const MAX_BADGE = 99

/** Pone el contador de pendientes en el enlace de eventos y en el grupo que lo contiene. */
export function withPendingBadge(links: SideLink[], pending: number): SideLink[] {
    if (pending === 0) return links
    const label = pending > MAX_BADGE ? `${MAX_BADGE}+` : String(pending)
    return links.map((link) => {
        if (link.href === EVENTS_HREF) return { ...link, label }
        if (!link.sub?.some((item) => item.href === EVENTS_HREF)) return link
        return { ...link, sub: link.sub.map((item) => (item.href === EVENTS_HREF ? { ...item, label } : item)) }
    })
}
