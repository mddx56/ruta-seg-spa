import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCheck } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

import { FormDialog } from '@/components/custom/form-dialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { usePendingAlerts } from '@/hooks/use-pending-alerts'
import { ALARM_LEVELS, LEVEL_ICONS, LEVEL_PLURAL_LABELS, LEVEL_TONE, countByLevel } from '@/lib/alarm-level'
import { resolveAlarmEvent } from '@/services/alarm-event-service'
import type { AlarmEvent } from '@/types/alarm-events'

async function resolveAll(events: AlarmEvent[]): Promise<number> {
    const results = await Promise.allSettled(events.map((event) => resolveAlarmEvent(event.id, '')))
    return results.filter((result) => result.status === 'rejected').length
}

/** Resumen de pendientes por severidad y atención en bloque, para el cliente final. */
export function EndUserEventTools() {
    const queryClient = useQueryClient()
    const { data: pending = [] } = usePendingAlerts()
    const [confirming, setConfirming] = useState(false)
    const counts = countByLevel(pending)

    const resolve = useMutation({
        mutationFn: resolveAll,
        onSuccess: (failed) => {
            queryClient.invalidateQueries({ queryKey: ['alarm-events'] })
            if (failed > 0) toast.error(`No se pudieron resolver ${failed} eventos.`)
            else toast.success('Eventos resueltos.')
            setConfirming(false)
        },
    })

    return (
        <>
            <div className='flex flex-wrap items-stretch gap-3'>
                {ALARM_LEVELS.map((level) => {
                    const Icon = LEVEL_ICONS[level]
                    return (
                        <Card key={level} className='flex min-w-36 items-center gap-3 px-4 py-3'>
                            <Icon className={`size-5 ${LEVEL_TONE[level]}`} aria-hidden />
                            <div>
                                <p className='text-2xl font-semibold leading-none'>{counts[level]}</p>
                                <p className='mt-1 text-xs text-muted-foreground'>{LEVEL_PLURAL_LABELS[level]} pendientes</p>
                            </div>
                        </Card>
                    )
                })}
                <Button variant='outline' className='ml-auto self-center' disabled={pending.length === 0} onClick={() => setConfirming(true)}>
                    <CheckCheck />
                    Atender todas ({pending.length})
                </Button>
            </div>

            <FormDialog
                title='Atender todas las alertas'
                description={`Se marcarán como resueltos ${pending.length} eventos pendientes.`}
                isOpen={confirming}
                onClose={() => setConfirming(false)}
                onConfirm={() => resolve.mutate(pending)}
                confirmLabel='Resolver todas'
                loading={resolve.isPending}
                size='sm'
            />
        </>
    )
}
