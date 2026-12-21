import { describe, expect, it } from 'bun:test'

import type { TypeVehicle } from '@/types/schemas'
import type { Vehicle } from '@/types/vehicles'
import { buildTypeByPlate } from './vehicle-type-by-plate'

const catalog: TypeVehicle[] = [{ id: 't1', name: 'Moto', code: 'MOTO', icon_web: 'motorbike', color: '#ff0000' }]

const vehicle = (placa: string, type?: { id: string; name: string }) =>
    ({ placa, model: { vehicle_type: type } }) as unknown as Vehicle

describe('buildTypeByPlate', () => {
    it('toma icono, código y color del catálogo', () => {
        const result = buildTypeByPlate([vehicle('ABC', { id: 't1', name: 'Moto' })], catalog)
        expect(result.get('ABC')?.icon_web).toBe('motorbike')
    })

    it('usa el nombre del vehículo si el tipo no está en el catálogo', () => {
        const result = buildTypeByPlate([vehicle('XYZ', { id: 't9', name: 'Otro' })], catalog)
        expect(result.get('XYZ')).toEqual({ id: 't9', name: 'Otro', color: '' })
    })

    it('omite los vehículos sin tipo', () => {
        expect(buildTypeByPlate([vehicle('NOP')], catalog).size).toBe(0)
    })
})
