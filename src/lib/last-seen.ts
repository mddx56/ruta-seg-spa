import type { CategorizedDevice } from '@/types/categorized-device';

export function lastSeenDate(device: CategorizedDevice): Date {
  return new Date(device.last_seen ?? device.server_time ?? device.device_time);
}
