import { describe, expect, it } from 'bun:test'

import { clampPosition } from './clamp-position'

const card = { width: 100, height: 50 }
const bounds = { width: 400, height: 300 }

describe('clampPosition', () => {
    it('deja igual una posición dentro del contenedor', () => {
        expect(clampPosition({ x: 120, y: 80 }, card, bounds)).toEqual({ x: 120, y: 80 })
    })

    it('empuja hacia adentro lo que se sale por cualquier borde', () => {
        expect(clampPosition({ x: -50, y: -10 }, card, bounds)).toEqual({ x: 8, y: 8 })
        expect(clampPosition({ x: 999, y: 999 }, card, bounds)).toEqual({ x: 292, y: 242 })
    })

    it('si la tarjeta no cabe, la pega al margen', () => {
        expect(clampPosition({ x: 50, y: 50 }, { width: 500, height: 400 }, bounds)).toEqual({ x: 8, y: 8 })
    })
})
