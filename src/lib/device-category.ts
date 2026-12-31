import type { CategorizedDevice } from '@/types/categorized-device';

export type DeviceCategory = CategorizedDevice['category'];

export const CATEGORY_COLORS: Record<DeviceCategory, string> = {
  live: '#22c55e',
  idling: '#f97316',
  parked: '#ef4444',
  offline: '#9ca3af',
};

/** La velocidad guardada solo vale mientras el equipo está en movimiento. */
export function currentSpeed(device: { category: string; speed?: number }): number {
  return device.category === 'live' ? (device.speed ?? 0) : 0;
}

export const CATEGORY_LABELS: Record<DeviceCategory, string> = {
  live: 'En movimiento',
  idling: 'Detenido',
  parked: 'Estacionado',
  offline: 'Sin conexión',
};

export const CATEGORY_TONE: Record<DeviceCategory, string> = {
  live: 'text-green-600 dark:text-green-400',
  idling: 'text-orange-600 dark:text-orange-400',
  parked: 'text-red-600 dark:text-red-400',
  offline: 'text-muted-foreground',
};

export const DEVICE_CATEGORIES = Object.keys(CATEGORY_COLORS) as DeviceCategory[];

export function hasValidPosition(device: Pick<CategorizedDevice, 'latitude' | 'longitude'>): boolean {
  return (
    Number.isFinite(device.latitude) &&
    Number.isFinite(device.longitude) &&
    (device.latitude !== 0 || device.longitude !== 0)
  );
}

export function deviceLabel(device: Pick<CategorizedDevice, 'placa' | 'imei'>): string {
  return device.placa || device.imei.slice(-6);
}

export type DeviceTab = 'all' | DeviceCategory;

export const DEVICE_TAB_LABELS: Record<DeviceTab, string> = { all: 'Todos', ...CATEGORY_LABELS };

export const DEVICE_TAB_VALUES: readonly DeviceTab[] = ['all', ...DEVICE_CATEGORIES];

export function toDeviceTab(value: string): DeviceTab {
  return DEVICE_TAB_VALUES.find((tab) => tab === value) ?? 'all';
}

export function tabIncludes(tab: DeviceTab, category: DeviceCategory): boolean {
  return tab === 'all' || tab === category;
}

export function ignitionLabel(ignition: boolean | null | undefined): string {
  if (ignition == null) return 'Sin dato';
  return ignition ? 'Encendido' : 'Apagado';
}
