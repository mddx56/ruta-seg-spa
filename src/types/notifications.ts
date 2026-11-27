import z from 'zod';

export type NotificationLevel = 'info' | 'warning' | 'critical';

export type NotificationItem = {
  id: string;
  type: string;
  type_name: string;
  level: NotificationLevel;
  title: string;
  message: string;
  data?: string;
  vehicle?: { id: string; placa: string };
  read: boolean;
  read_at?: string;
  occurred_at: string;
  created_at: string;
};

export type NotificationPage = {
  items: NotificationItem[];
  total: number;
  page: number;
  per_page: number;
};

export type NotificationFilters = {
  unread?: boolean;
  level?: NotificationLevel;
  type?: string;
  from?: string;
  to?: string;
  page?: number;
  per_page?: number;
};

export type NotificationType = {
  id: string;
  code: string;
  name: string;
  description?: string;
  level: NotificationLevel;
  default_enabled: boolean;
  mandatory: boolean;
  status: boolean;
};

export type NotificationPreference = {
  notification_type_id: string;
  code: string;
  name: string;
  description?: string;
  level: NotificationLevel;
  mandatory: boolean;
  enabled: boolean;
};

export const LEVEL_LABELS: Record<NotificationLevel, string> = {
  info: 'Informativa',
  warning: 'Advertencia',
  critical: 'Crítica',
};

export const notificationTypeSchema = z.object({
  code: z
    .string()
    .min(2, { message: 'Mínimo 2 caracteres.' })
    .max(50, { message: 'Máximo 50 caracteres.' })
    .regex(/^[A-Z][A-Z0-9_]*$/, { message: 'Solo mayúsculas, números y guion bajo (ej. LOW_BATTERY).' }),
  name: z.string().min(2, { message: 'Nombre es requerido.' }).max(100),
  description: z.string().optional().default(''),
  level: z.enum(['info', 'warning', 'critical']),
  default_enabled: z.boolean().default(true),
  mandatory: z.boolean().default(false),
});

export type NotificationTypeFormValues = z.infer<typeof notificationTypeSchema>;

export type NotificationTypePayload = {
  code?: string;
  name: string;
  description?: string;
  level: NotificationLevel;
  default_enabled: boolean;
  mandatory: boolean;
};

// El evento de ubicación (MOVING_WHILE_OFF) trae las coordenadas en data, que llega como string JSON.
export function notificationCoordinates(item: NotificationItem): { lat: number; lng: number } | null {
  if (!item.data) return null;
  try {
    const data = JSON.parse(item.data) as Record<string, string>;
    const lat = Number(data.latitude);
    const lng = Number(data.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0) ? { lat, lng } : null;
  } catch {
    return null;
  }
}
