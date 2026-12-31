import { Link } from 'react-router-dom'

import { Switch } from '@/components/ui/switch'
import { useNotificationPreferences, useUpdatePreference } from '@/hooks/use-notification-center'
import { countByType } from '@/lib/alert-filters'
import { cn } from '@/lib/utils'
import type { AlarmEvent } from '@/types/alarm-events'

/** Enciende o apaga cada alarma en el servidor; las de reglas muestran además cuántas hay pendientes. */
export function AlarmTypeFlyout({ pending }: { pending: AlarmEvent[] }) {
    const { data: preferences = [] } = useNotificationPreferences()
    const updatePreference = useUpdatePreference()
    const counts = countByType(pending)

    return (
        <div className='flex flex-col gap-1'>
            <p className='px-2 pb-1 text-sm font-medium'>Tipos de alarma</p>
            {preferences.map((preference) => {
                const count = counts[preference.code] ?? 0
                return (
                    <label key={preference.code} className='flex cursor-pointer items-center gap-3 rounded-sm px-2 py-1.5 hover:bg-muted'>
                        <span className='min-w-0 flex-1'>
                            <span className={cn('block truncate text-sm', !preference.enabled && 'text-muted-foreground')}>{preference.name}</span>
                            {count > 0 && (
                                <span className='block text-xs text-muted-foreground'>
                                    {count} {count === 1 ? 'pendiente' : 'pendientes'}
                                </span>
                            )}
                        </span>
                        <Switch
                            checked={preference.enabled}
                            disabled={preference.mandatory || updatePreference.isPending}
                            onCheckedChange={(enabled) =>
                                updatePreference.mutate({ notification_type_id: preference.notification_type_id, enabled })
                            }
                            aria-label={`Recibir: ${preference.name}`}
                        />
                    </label>
                )
            })}
            <Link to='/alarm-events' className='mt-1 border-t px-2 pt-2 text-xs text-primary hover:underline'>
                Ver todas las alertas
            </Link>
        </div>
    )
}
