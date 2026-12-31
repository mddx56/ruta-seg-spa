import { formatDistance } from 'date-fns'
import { es } from 'date-fns/locale'

/** La API manda la fecha en cero cuando nunca hubo señal. */
export const wasSeen = (date: Date) => date.getTime() > 0

/** "hace 2 minutos": la forma de decir cuánto pasó desde un instante, igual en toda la app. */
export function formatAgo(date: Date | string | number, now: Date | number = Date.now()): string {
    if (!wasSeen(new Date(date))) return 'sin datos'
    return formatDistance(new Date(date), now, { locale: es, addSuffix: true })
}

/** Antigüedad corta para listas densas: "8 s", "12 min", "2 h", "3 d". */
export function formatShortAge(date: Date, now: number = Date.now()): string {
    const seconds = Math.max(0, Math.floor((now - date.getTime()) / 1000))
    if (Number.isNaN(seconds) || date.getTime() <= 0) return '—'
    if (seconds < 60) return `${seconds} s`
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} h`
    return `${Math.floor(seconds / 86400)} d`
}
