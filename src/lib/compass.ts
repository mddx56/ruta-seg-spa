const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'] as const

export function compassPoint(course: number): string {
    const normalized = ((course % 360) + 360) % 360
    return POINTS[Math.round(normalized / 45) % POINTS.length]
}
