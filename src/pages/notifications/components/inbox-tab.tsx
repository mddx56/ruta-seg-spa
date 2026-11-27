import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NotificationRow } from '@/components/notification-item';
import { useMarkAllRead, useMarkRead, useNotifications, useUnreadCount } from '@/hooks/use-notification-center';
import { getNotificationTypes } from '@/services/notification-center-service';
import { LEVEL_LABELS, type NotificationFilters, type NotificationLevel } from '@/types/notifications';

const PAGE_SIZE = 20;
const ALL = 'all';

type ReadFilter = typeof ALL | 'unread' | 'read';

export function InboxTab() {
  const [readFilter, setReadFilter] = useState<ReadFilter>(ALL);
  const [level, setLevel] = useState<string>(ALL);
  const [type, setType] = useState<string>(ALL);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  const filters: NotificationFilters = {
    unread: readFilter === ALL ? undefined : readFilter === 'unread',
    level: level === ALL ? undefined : (level as NotificationLevel),
    type: type === ALL ? undefined : type,
    from: from || undefined,
    to: to || undefined,
    page,
    per_page: PAGE_SIZE,
  };

  const { data, isLoading, isFetching } = useNotifications(filters);
  const { data: unread = 0 } = useUnreadCount();
  const { data: types = [] } = useQuery({ queryKey: ['notification-center', 'types'], queryFn: () => getNotificationTypes() });
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));

  // Cambiar un filtro vuelve a la primera página; si no, se quedaría en una página que ya no existe.
  const withFirstPage = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Select value={readFilter} onValueChange={withFirstPage(setReadFilter as (value: string) => void)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas</SelectItem>
            <SelectItem value="unread">Sin leer</SelectItem>
            <SelectItem value="read">Leídas</SelectItem>
          </SelectContent>
        </Select>

        <Select value={level} onValueChange={withFirstPage(setLevel)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos los niveles</SelectItem>
            {(Object.keys(LEVEL_LABELS) as NotificationLevel[]).map((key) => (
              <SelectItem key={key} value={key}>
                {LEVEL_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={type} onValueChange={withFirstPage(setType)}>
          <SelectTrigger className="w-[240px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos los eventos</SelectItem>
            {types.map((item) => (
              <SelectItem key={item.id} value={item.code}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Desde
          <Input type="date" value={from} max={to || undefined} onChange={(event) => withFirstPage(setFrom)(event.target.value)} className="w-[150px]" />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Hasta
          <Input type="date" value={to} min={from || undefined} onChange={(event) => withFirstPage(setTo)(event.target.value)} className="w-[150px]" />
        </label>

        <Button className="ml-auto" variant="outline" disabled={unread === 0 || markAllRead.isPending} onClick={() => markAllRead.mutate()}>
          <CheckCheck className="mr-2 h-4 w-4" /> Marcar todas como leídas
        </Button>
      </div>

      <div className="overflow-hidden rounded-md border">
        {isLoading && <p className="p-8 text-center text-sm text-muted-foreground">Cargando...</p>}
        {!isLoading && data?.items.length === 0 && (
          <p className="p-8 text-center text-sm text-muted-foreground">No hay notificaciones con estos filtros.</p>
        )}
        <div className="divide-y">
          {data?.items.map((notification) => (
            <NotificationRow key={notification.id} notification={notification} onMarkRead={markRead.mutate} />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {data?.total ?? 0} notificaciones{unread > 0 && ` · ${unread} sin leer`}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1 || isFetching} onClick={() => setPage((current) => current - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span>
            Página {page} de {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages || isFetching} onClick={() => setPage((current) => current + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
