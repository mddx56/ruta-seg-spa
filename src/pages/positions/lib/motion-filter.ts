import type { NumberedPosition } from '@/types/positions'

export type MotionFilter = 'all' | 'moving' | 'stopped'

export const MOTION_OPTIONS = [
    { value: 'all', label: 'Todas' },
    { value: 'moving', label: 'En movimiento' },
    { value: 'stopped', label: 'Detenido' },
] as const

export function filterByMotion(positions: NumberedPosition[], filter: MotionFilter): NumberedPosition[] {
    if (filter === 'all') return positions
    return positions.filter((position) => (position.speed > 0) === (filter === 'moving'))
}
