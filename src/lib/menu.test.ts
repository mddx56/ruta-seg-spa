import { describe, expect, test } from 'bun:test'

import type { Access, PermissionScope } from '@/types/access'
import { firstAllowedRoute, isRouteAllowed, visibleLinks } from './menu'
import { P } from './permissions'

const SEED_USER_PERMISSIONS = [
    P.monitoring.live,
    P.monitoring.history,
    P.monitoring.positions,
    P.fleet.myVehicles,
    P.alarms.mine,
    P.notifications.view,
]

function accessWith(permissions: string[], scope: PermissionScope = 'own'): Access {
    return {
        client: 'web',
        role: null,
        all_access: false,
        modules: [],
        permissions: Object.fromEntries(permissions.map((code) => [code, scope])),
    }
}

describe('menú del rol user', () => {
    const access = accessWith(SEED_USER_PERMISSIONS)

    test('ve solo sus enlaces, con Mis alarmas agrupado', () => {
        const titles = visibleLinks(access).map((link) => link.title)
        expect(titles).toEqual(['Monitoreo', 'Historial', 'Posiciones', 'Mis vehículos', 'Mis alarmas', 'Notificaciones'])
    })

    test('Mis alarmas muestra geocercas, reglas y eventos', () => {
        const group = visibleLinks(access).find((link) => link.title === 'Mis alarmas')
        expect(group?.sub?.map((item) => item.href)).toEqual(['/geocercas', '/alarm-rules', '/alarm-events'])
    })

    test('aterriza en Monitoreo y no en el Dashboard', () => {
        expect(firstAllowedRoute(access)).toBe('/maps')
    })

    test('puede entrar a sus rutas y no a las de administración', () => {
        for (const path of ['/maps', '/history', '/positions', '/my-vehicles', '/geocercas', '/alarm-events', '/notifications', '/profile']) {
            expect(isRouteAllowed(access, path)).toBe(true)
        }
        for (const path of ['/dashboard', '/devices', '/users', '/vehicles', '/iam/roles', '/micros/fines']) {
            expect(isRouteAllowed(access, path)).toBe(false)
        }
    })
})
