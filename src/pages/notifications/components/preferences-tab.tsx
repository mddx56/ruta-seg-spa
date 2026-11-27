import { Lock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { LevelBadge } from '@/components/notification-item';
import { useNotificationPreferences, useUpdatePreference } from '@/hooks/use-notification-center';

export function PreferencesTab() {
  const { data: preferences = [], isLoading } = useNotificationPreferences();
  const updatePreference = useUpdatePreference();

  if (isLoading) return <p className="p-8 text-center text-sm text-muted-foreground">Cargando...</p>;
  if (preferences.length === 0) {
    return <p className="p-8 text-center text-sm text-muted-foreground">No hay tipos de notificación disponibles.</p>;
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Elige qué avisos quieres recibir. Si desactivas uno, no se guarda ni te llega al celular.
      </p>

      <div className="divide-y rounded-md border">
        {preferences.map((preference) => (
          <div key={preference.notification_type_id} className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium">{preference.name}</p>
                <LevelBadge level={preference.level} />
                {preference.mandatory && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Lock className="h-3 w-3" /> Obligatoria
                  </span>
                )}
              </div>
              {preference.description && <p className="text-sm text-muted-foreground">{preference.description}</p>}
            </div>

            <Switch
              checked={preference.enabled}
              disabled={preference.mandatory || updatePreference.isPending}
              aria-label={`Recibir: ${preference.name}`}
              onCheckedChange={(enabled) =>
                updatePreference.mutate({ notification_type_id: preference.notification_type_id, enabled })
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
