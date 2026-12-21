import { Link } from 'react-router-dom'

import { Switch } from '@/components/ui/switch'
import { countByType } from '@/lib/alert-filters'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/stores/preferences-store'
import { RULE_TYPE_LABELS } from '@/types/alarm-rules'
import type { AlarmEvent } from '@/types/alarm-events'

/** Qué tipos de alarma se ven en el mapa; cada uno indica cuántos pendientes tiene. */
export function AlarmTypeFlyout({ pending }: { pending: AlarmEvent[] }) {
    const hiddenTypes = usePreferences((state) => state.hiddenAlarmTypes)
    const toggleType = usePreferences((state) => state.toggleAlarmType)
    const counts = countByType(pending)

    return (
        <div className='flex flex-col gap-1'>
            <p className='px-2 pb-1 text-sm font-medium'>Tipos de alarma</p>
            {Object.entries(RULE_TYPE_LABELS).map(([code, label]) => {
                const visible = !hiddenTypes.includes(code)
                const count = counts[code] ?? 0
                return (
                    <label key={code} className='flex cursor-pointer items-center gap-3 rounded-sm px-2 py-1.5 hover:bg-muted'>
                        <span className='min-w-0 flex-1'>
                            <span className={cn('block truncate text-sm', !visible && 'text-muted-foreground')}>{label}</span>
                            <span className='block text-xs text-muted-foreground'>
                                {count} {count === 1 ? 'pendiente' : 'pendientes'}
                            </span>
                        </span>
                        <Switch checked={visible} onCheckedChange={() => toggleType(code)} aria-label={`Ver ${label}`} />
                    </label>
                )
            })}
            <Link to='/alarm-events' className='mt-1 border-t px-2 pt-2 text-xs text-primary hover:underline'>
                Ver todas las alertas
            </Link>
        </div>
    )
}
