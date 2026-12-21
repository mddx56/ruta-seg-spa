export interface Point {
    x: number
    y: number
}

export interface Size {
    width: number
    height: number
}

/** Mantiene una tarjeta dentro de su contenedor, con un margen, aunque la ventana se haya achicado. */
export function clampPosition(position: Point, card: Size, bounds: Size, margin = 8): Point {
    const maxX = Math.max(margin, bounds.width - card.width - margin)
    const maxY = Math.max(margin, bounds.height - card.height - margin)
    return {
        x: Math.min(Math.max(position.x, margin), maxX),
        y: Math.min(Math.max(position.y, margin), maxY),
    }
}
