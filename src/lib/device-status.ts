import type { CategorizedDevice } from '@/types/categorized-device';

// El WebSocket nunca emite 'offline' por sí mismo, así que forzamos el corte acá.
export const STALE_AFTER_MS = 20 * 1000;

export function isStale(deviceTime: string, now: number = Date.now()): boolean {
    const ts = Date.parse(deviceTime);
    if (Number.isNaN(ts)) return true;
    return now - ts > STALE_AFTER_MS;
}

// Fuerza 'offline' si el dato quedó stale, sin esperar un nuevo mensaje del servidor.
export function resolveCategory(
    device: CategorizedDevice,
    now: number = Date.now()
): CategorizedDevice['category'] {
    if (isStale(device.device_time, now)) return 'offline';
    return device.category;
}
