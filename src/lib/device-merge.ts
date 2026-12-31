import type { CategorizedDevice } from '@/types/categorized-device';

function parseTime(value?: string): number {
  const ms = value ? Date.parse(value) : NaN;
  return Number.isNaN(ms) ? 0 : ms;
}

// Un retroceso mayor no es un mensaje atrasado: cambió el reloj del servidor.
const CLOCK_RESET_MS = 5 * 60_000;

/** Gana el estado calculado más tarde; si algún dato no trae computed_at se compara server_time. */
export function mergeDevice(current: CategorizedDevice | undefined, incoming: CategorizedDevice): CategorizedDevice {
  if (!current) return incoming;

  const byComputed = Boolean(current.computed_at && incoming.computed_at);
  const age = byComputed
    ? parseTime(incoming.computed_at) - parseTime(current.computed_at)
    : parseTime(incoming.server_time) - parseTime(current.server_time);
  if (byComputed && age < -CLOCK_RESET_MS) return { ...current, ...incoming };
  if (age < 0) return current;

  const merged = { ...current, ...incoming };
  // La ubicación nunca retrocede, aunque el cálculo sea más nuevo.
  if (parseTime(incoming.server_time) < parseTime(current.server_time)) {
    const { latitude, longitude, speed, course, device_time, server_time } = current;
    Object.assign(merged, { latitude, longitude, speed, course, device_time, server_time });
  }
  return merged;
}
