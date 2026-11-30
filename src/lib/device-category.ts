import type { CategorizedDevice } from '@/types/categorized-device';

export type DeviceCategory = CategorizedDevice['category'];

export const CATEGORY_COLORS: Record<DeviceCategory, string> = {
  live: '#22c55e',
  idling: '#3b82f6',
  parked: '#ef4444',
  offline: '#9ca3af',
};

export const CATEGORY_LABELS: Record<DeviceCategory, string> = {
  live: 'En movimiento',
  idling: 'Detenido',
  parked: 'Estacionado',
  offline: 'Sin conexión',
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

/** Pestañas que se muestran: los sin conexión van dentro de "parked". */
export type DeviceTabValue = Exclude<DeviceTab, 'offline'>;

export const DEVICE_TAB_VALUES: readonly DeviceTabValue[] = ['all', 'live', 'idling', 'parked'];

export const DEVICE_TAB_LABELS: Record<DeviceTabValue, string> = {
  all: 'Todos',
  live: 'En movimiento',
  idling: 'Detenidos',
  parked: 'Apagados y sin conexión',
};

export const DEVICE_TAB_SHORT_LABELS: Record<DeviceTabValue, string> = {
  all: 'Todos',
  live: 'En vivo',
  idling: 'Detenidos',
  parked: 'Apagados',
};

export function toDeviceTab(value: string): DeviceTabValue {
  return DEVICE_TAB_VALUES.find((tab) => tab === value) ?? 'all';
}

export function tabIncludes(tab: DeviceTab, category: DeviceCategory): boolean {
  if (tab === 'all') return true;
  if (tab === 'parked') return category === 'parked' || category === 'offline';
  return tab === category;
}
