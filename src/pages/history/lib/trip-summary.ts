import type { TimelineEvent, TripData } from '@/types/route-history'

export interface TripSummary {
    trips: number
    distanceKm: number
    movingMinutes: number
    maxSpeed: number
}

const MS_PER_MINUTE = 60_000
const MINUTES_PER_HOUR = 60

export function summarizeTrips(events: TimelineEvent[]): TripSummary {
    return events
        .filter((event) => event.type === 'trip')
        .reduce<TripSummary>(
            (summary, event) => {
                const data = event.data as TripData
                const elapsed = new Date(event.end_time).getTime() - new Date(event.start_time).getTime()
                return {
                    trips: summary.trips + 1,
                    distanceKm: summary.distanceKm + (data.distance_km || 0),
                    movingMinutes: summary.movingMinutes + (Number.isFinite(elapsed) ? Math.max(0, elapsed) / MS_PER_MINUTE : 0),
                    maxSpeed: Math.max(summary.maxSpeed, data.max_speed || 0),
                }
            },
            { trips: 0, distanceKm: 0, movingMinutes: 0, maxSpeed: 0 },
        )
}

/** "2 h 05 min" o "35 min". */
export function formatMinutes(totalMinutes: number): string {
    const minutes = Math.round(totalMinutes)
    const hours = Math.floor(minutes / MINUTES_PER_HOUR)
    const rest = minutes % MINUTES_PER_HOUR
    return hours > 0 ? `${hours} h ${String(rest).padStart(2, '0')} min` : `${rest} min`
}
