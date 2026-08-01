import type { CategorizedDevice } from '@/types/categorized-device';

// Cuánto puede pasar sin una posición nueva antes de dejar de confiar en el último
// estado recibido (velocidad, categoría) y marcarlo como offline. El WebSocket solo
// reclasifica un dispositivo cuando llega una posición nueva (ver resolveCategory en
// providers/websocket/broadcaster.go) y NUNCA emite 'offline' por sí mismo: si el
// dispositivo deja de transmitir, no llega ningún mensaje que lo actualice y la UI se
// queda mostrando "En Vivo" a la velocidad de la última lectura indefinidamente.
// Los trackers GPS reportan cada 10-60s en movimiento, así que 20s alcanza para
// tolerar jitter de red sin dejar un estado "En Vivo" obsoleto por minutos u horas.
export const STALE_AFTER_MS = 20 * 1000;

export function isStale(deviceTime: string, now: number = Date.now()): boolean {
    const ts = Date.parse(deviceTime);
    if (Number.isNaN(ts)) return true;
    return now - ts > STALE_AFTER_MS;
}

// Categoría "efectiva": la reportada por el servidor mientras el dato sea reciente,
// forzada a 'offline' si ya pasó el umbral sin necesidad de esperar un nuevo mensaje.
export function resolveCategory(
    device: CategorizedDevice,
    now: number = Date.now()
): CategorizedDevice['category'] {
    if (isStale(device.device_time, now)) return 'offline';
    return device.category;
}
