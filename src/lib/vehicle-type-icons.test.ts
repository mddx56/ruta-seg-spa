import { describe, expect, test } from 'bun:test'

import { typeVehicleSchema } from '@/types/schemas'
import { resolveVehicleTypeIcon, VEHICLE_TYPE_ICONS } from './vehicle-type-icons'

describe('resolveVehicleTypeIcon', () => {
    test('un nombre conocido gana sobre el código', () => {
        expect(resolveVehicleTypeIcon('truck', 'BUS')).toBe(VEHICLE_TYPE_ICONS.truck.icon)
    })

    test('sin nombre usa el icono del código, sin importar mayúsculas', () => {
        expect(resolveVehicleTypeIcon(null, 'bus')).toBe(VEHICLE_TYPE_ICONS.bus.icon)
        expect(resolveVehicleTypeIcon('', 'MOTO')).toBe(VEHICLE_TYPE_ICONS.motorbike.icon)
    })

    test('un nombre desconocido o nada cae al icono por defecto', () => {
        expect(resolveVehicleTypeIcon('no-existe', 'XYZ')).toBe(VEHICLE_TYPE_ICONS.car.icon)
        expect(resolveVehicleTypeIcon()).toBe(VEHICLE_TYPE_ICONS.car.icon)
    })
})

describe('typeVehicleSchema', () => {
    const valid = { name: 'Autobús', color: '#2563EB', icon_web: 'bus', icon_mobile: 'directions_bus' }

    test('acepta valores válidos y los iconos vacíos', () => {
        expect(typeVehicleSchema.safeParse(valid).success).toBe(true)
        expect(typeVehicleSchema.safeParse({ ...valid, icon_web: '', icon_mobile: '' }).success).toBe(true)
    })

    test('rechaza colores mal formados', () => {
        for (const color of ['2563EB', '#fff', 'azul', '']) {
            expect(typeVehicleSchema.safeParse({ ...valid, color }).success).toBe(false)
        }
    })

    test('el icono web debe estar en la lista y el móvil solo caracteres seguros', () => {
        expect(typeVehicleSchema.safeParse({ ...valid, icon_web: 'no-existe' }).success).toBe(false)
        expect(typeVehicleSchema.safeParse({ ...valid, icon_mobile: 'mi icono' }).success).toBe(false)
        expect(typeVehicleSchema.safeParse({ ...valid, icon_mobile: 'a'.repeat(65) }).success).toBe(false)
    })
})
