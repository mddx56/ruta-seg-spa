import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { NotificationRow } from '@/components/notification-item';
import { useMarkAllRead, useMarkRead, useNotifications, useUnreadCount } from '@/hooks/use-notification-center';

const PANEL_SIZE = 8;

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data: unread = 0 } = useUnreadCount();
  const { data: page, isLoading } = useNotifications({ per_page: PANEL_SIZE }, open);
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const goToInbox = () => {
    setOpen(false);
    navigate('/notifications');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-full" aria-label="Notificaciones">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium leading-none text-destructive-foreground">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[22rem] p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <p className="text-sm font-medium">Notificaciones</p>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            disabled={unread === 0 || markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            <CheckCheck className="mr-1 h-3 w-3" /> Marcar todas
          </Button>
        </div>

        <ScrollArea className="max-h-96">
          {isLoading && <p className="p-4 text-center text-sm text-muted-foreground">Cargando...</p>}
          {!isLoading && page?.items.length === 0 && (
            <p className="p-6 text-center text-sm text-muted-foreground">No tienes notificaciones.</p>
          )}
          <div className="divide-y">
            {page?.items.map((notification) => (
              <NotificationRow key={notification.id} notification={notification} onMarkRead={markRead.mutate} compact />
            ))}
          </div>
        </ScrollArea>

        <div className="border-t p-1">
          <Button variant="ghost" className="w-full text-sm" onClick={goToInbox}>
            Ver todas
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
