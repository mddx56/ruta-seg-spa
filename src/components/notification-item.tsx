import { format, formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { AlertTriangle, Bell, Check, MapPin, OctagonAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LEVEL_LABELS, notificationCoordinates, type NotificationItem, type NotificationLevel } from '@/types/notifications';

const LEVEL_STYLES: Record<NotificationLevel, string> = {
  info: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  critical: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
};

const LEVEL_ICONS: Record<NotificationLevel, typeof Bell> = {
  info: Bell,
  warning: AlertTriangle,
  critical: OctagonAlert,
};

export function LevelBadge({ level }: { level: NotificationLevel }) {
  return (
    <Badge variant="outline" className={cn('border-none', LEVEL_STYLES[level])}>
      {LEVEL_LABELS[level]}
    </Badge>
  );
}

interface NotificationRowProps {
  notification: NotificationItem;
  onMarkRead: (id: string) => void;
  compact?: boolean;
}

export function NotificationRow({ notification, onMarkRead, compact = false }: NotificationRowProps) {
  const Icon = LEVEL_ICONS[notification.level] ?? Bell;
  const coordinates = notificationCoordinates(notification);
  const occurredAt = new Date(notification.occurred_at);

  return (
    <div className={cn('flex gap-3 p-3', !notification.read && 'bg-muted/50')}>
      <div className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full', LEVEL_STYLES[notification.level])}>
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className={cn('text-sm leading-tight', !notification.read && 'font-semibold')}>{notification.title}</p>
          {!notification.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Sin leer" />}
        </div>
        <p className={cn('text-sm text-muted-foreground', compact && 'line-clamp-2')}>{notification.message}</p>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span title={format(occurredAt, "dd/MM/yyyy HH:mm:ss")}>
            {formatDistanceToNow(occurredAt, { addSuffix: true, locale: es })}
          </span>
          {!compact && <LevelBadge level={notification.level} />}
          {!compact && notification.vehicle?.placa && <Badge variant="secondary">{notification.vehicle.placa}</Badge>}
          {coordinates && (
            <a
              className="inline-flex items-center gap-1 text-primary hover:underline"
              href={`https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`}
              target="_blank"
              rel="noreferrer"
            >
              <MapPin className="h-3 w-3" /> Ver ubicación
            </a>
          )}
          {!notification.read && (
            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => onMarkRead(notification.id)}>
              <Check className="mr-1 h-3 w-3" /> Marcar leída
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
