import { describe, expect, test } from 'bun:test'

import type { TimelineEvent } from '@/types/route-history'
import { formatMinutes, summarizeTrips } from './trip-summary'

const trip = (start: string, end: string, distanceKm: number, maxSpeed: number): TimelineEvent => ({
    type: 'trip',
    start_time: start,
    end_time: end,
    duration: '',
    data: { distance_km: distanceKm, max_speed: maxSpeed, avg_speed: 0, start_time: start, end_time: end, duration: '' },
})

const stop: TimelineEvent = {
    type: 'stop',
    start_time: '2026-12-20T09:00:00Z',
    end_time: '2026-12-20T09:30:00Z',
    duration: '',
    data: { latitude: 0, longitude: 0, battery_level: 80, start_time: '', end_time: '', duration: '' },
}

describe('summarizeTrips', () => {
    test('suma viajes, km y minutos e ignora las paradas', () => {
        const summary = summarizeTrips([
            trip('2026-12-20T08:00:00Z', '2026-12-20T08:45:00Z', 12.5, 60),
            stop,
            trip('2026-12-20T10:00:00Z', '2026-12-20T10:15:00Z', 3, 80),
        ])
        expect(summary).toEqual({ trips: 2, distanceKm: 15.5, movingMinutes: 60, maxSpeed: 80 })
    })

    test('sin viajes todo queda en cero', () => {
        expect(summarizeTrips([stop])).toEqual({ trips: 0, distanceKm: 0, movingMinutes: 0, maxSpeed: 0 })
    })
})

describe('formatMinutes', () => {
    test('muestra horas y minutos', () => {
        expect(formatMinutes(125)).toBe('2 h 05 min')
        expect(formatMinutes(35)).toBe('35 min')
    })
})
