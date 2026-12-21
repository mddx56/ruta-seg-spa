import type { Access, PermissionScope } from '@/types/access';

export const CLIENT_WEB = 'web';

export const ACCESS_STALE_EVENT = 'access:stale';

export const ACCESS_ERROR_CODES = ['permission_denied', 'module_disabled', 'client_not_allowed'] as const;

// Códigos del catálogo de la API (cliente.módulo.interfaz.acción). Un código que la API no declare nunca llega en `access`.
export const P = {
  dashboard: { view: 'web.dashboard.overview.view' },
  monitoring: {
    live: 'web.monitoring.live.view',
    history: 'web.monitoring.history.view',
    positions: 'web.monitoring.positions.view',
  },
  users: {
    view: 'web.users.list.view',
    block: 'web.users.list.block',
    status: 'web.users.list.status',
    resetPassword: 'web.users.list.reset-password',
    assignRole: 'web.users.list.assign-role',
  },
  devices: { view: 'web.devices.list.view' },
  installations: {
    view: 'web.installations.list.view',
    create: 'web.installations.list.create',
    uninstall: 'web.installations.list.uninstall',
  },
  fleet: {
    makes: 'web.fleet.makes.view',
    models: 'web.fleet.models.view',
    vehicleTypes: 'web.fleet.vehicle-types.view',
    vehicles: 'web.fleet.vehicles.view',
    myVehicles: 'web.fleet.my-vehicles.view',
  },
  micros: {
    liveMap: 'web.micros.live-map.view',
    routes: 'web.micros.routes.view',
    geofences: 'web.micros.geofences.view',
    fares: 'web.micros.fares.view',
    assignments: 'web.micros.assignments.view',
    laps: 'web.micros.laps.view',
    fines: 'web.micros.fines.view',
  },
  alarms: { rules: 'web.alarms.rules.view', mine: 'web.alarms.mine.view' },
  sales: {
    subscriptions: 'web.sales.subscriptions.view',
    coupons: 'web.sales.coupons.view',
    discounts: 'web.sales.discounts.view',
    plans: 'web.sales.plans.view',
  },
  analysis: { view: 'web.analysis.overview.view' },
  settings: { view: 'web.settings.general.view' },
  notifications: { view: 'web.notifications.inbox.view' },
  iam: {
    roles: 'web.iam.roles.view',
    audit: 'web.iam.audit.view',
    simulator: 'web.iam.simulator.view',
  },
  platform: {
    tenants: 'web.platform.tenants.view',
    manageAccess: 'web.platform.tenants.manage-access',
    transferDevice: 'web.platform.tenants.transfer-device',
    templates: 'web.platform.templates.view',
    catalog: 'web.platform.catalog.view',
    audit: 'web.platform.audit.view',
    appVersions: 'web.platform.app-versions.view',
    backup: 'web.platform.backup.run',
    logSocket: 'web.platform.log-socket.view',
  },
} as const;

export const scopeOf = (access: Access | null | undefined, permission: string): PermissionScope | undefined =>
  access?.permissions[permission];

export const hasPermission = (access: Access | null | undefined, permission: string): boolean =>
  scopeOf(access, permission) !== undefined;

export const hasAnyPermission = (access: Access | null | undefined, permissions: readonly string[]): boolean =>
  permissions.some((permission) => hasPermission(access, permission));
