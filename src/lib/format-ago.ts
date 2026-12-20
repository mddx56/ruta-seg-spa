import { formatDistance } from 'date-fns'
import { es } from 'date-fns/locale'

/** "hace 2 minutos": la forma de decir cuánto pasó desde un instante, igual en toda la app. */
export function formatAgo(date: Date | string | number, now: Date | number = Date.now()): string {
    return formatDistance(new Date(date), now, { locale: es, addSuffix: true })
}
