import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { getErrorMessage } from '@/lib/api-error'
import { createAlarmRule, getAlarmRules, toggleAlarmRule, updateAlarmRule } from '@/services/alarm-rule-service'
import { realtimeService } from '@/services/realtime-service'
import { MAX_SPEED_KMH, findSpeedRule, parseSpeedLimit, speedRuleInput } from '../lib/speed-limit-rule'

const RULES_KEY = ['alarm-rules']

/** El límite personal es la regla de exceso de velocidad propia: el aviso llega por las notificaciones de siempre. */
export function ProfileSpeedLimitCard() {
    const queryClient = useQueryClient()
    const { data: rules } = useQuery({ queryKey: RULES_KEY, queryFn: getAlarmRules })
    const { data: devices = [] } = useQuery({
        queryKey: ['categorized-devices'],
        queryFn: () => realtimeService.getCategorizedDevices(),
    })

    const rule = findSpeedRule(rules?.data ?? [])
    const [value, setValue] = useState('')

    useEffect(() => {
        setValue(rule?.speed_limit ? String(rule.speed_limit) : '')
    }, [rule?.id, rule?.speed_limit])

    const limit = parseSpeedLimit(value)
    const invalid = value !== '' && limit === null
    const unchanged = !!rule && limit === rule.speed_limit

    const refresh = () => queryClient.invalidateQueries({ queryKey: RULES_KEY })
    const onError = (error: unknown) => toast.error(getErrorMessage(error))

    const save = useMutation({
        mutationFn: (newLimit: number) => {
            const input = speedRuleInput(newLimit, devices.map((device) => device.imei), rule)
            return rule ? updateAlarmRule(rule.id, input) : createAlarmRule(input)
        },
        onSuccess: () => {
            refresh()
            toast.success('Límite de velocidad guardado.')
        },
        onError,
    })

    const toggle = useMutation({ mutationFn: () => toggleAlarmRule(rule!.id), onSuccess: refresh, onError })

    return (
        <Card>
            <CardHeader>
                <CardTitle>Límite de velocidad</CardTitle>
                <CardDescription>Te avisamos cuando cualquiera de tus vehículos lo supere.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-end gap-3">
                    <div className="space-y-2">
                        <Label htmlFor="speed-limit">Velocidad máxima (km/h)</Label>
                        <Input
                            id="speed-limit"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={MAX_SPEED_KMH}
                            className="w-40"
                            value={value}
                            aria-invalid={invalid}
                            onChange={(event) => setValue(event.target.value)}
                        />
                    </div>
                    <Button
                        disabled={limit === null || unchanged || save.isPending || (!rule && devices.length === 0)}
                        onClick={() => limit !== null && save.mutate(limit)}
                    >
                        Guardar
                    </Button>
                </div>
                {invalid && <p className="text-sm text-destructive">Indica un número entre 1 y {MAX_SPEED_KMH}.</p>}
                {!rule && devices.length === 0 && (
                    <p className="text-sm text-muted-foreground">Necesitas al menos un vehículo con dispositivo para definir un límite.</p>
                )}
                {rule && (
                    <div className="flex items-center justify-between rounded-md border p-3">
                        <Label htmlFor="speed-limit-active" className="m-0">
                            Avisarme
                        </Label>
                        <Switch
                            id="speed-limit-active"
                            checked={rule.is_active}
                            disabled={toggle.isPending}
                            onCheckedChange={() => toggle.mutate()}
                        />
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
