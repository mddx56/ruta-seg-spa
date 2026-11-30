import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import z from 'zod'

import { DeviceMultiSelect } from '@/components/common/device-multi-select'
import { FormDialog } from '@/components/custom/form-dialog'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { ALL_DAYS_MASK, RULE_TYPE_LABELS, WEEK_DAYS, type AlarmRule, type AlarmRuleInput, type RuleType, type RuleTypeCode } from '@/types/alarm-rules'
import type { Geofence } from '@/types/geofence'

const FORM_ID = 'alarm-rule-form'
const MAX_SPEED_KMH = 300

const ruleSchema = z
    .object({
        name: z.string().trim().min(2, { message: 'El nombre debe tener mínimo 2 letras.' }).max(100, { message: 'Máximo 100 letras.' }),
        type: z.string().min(1, { message: 'Elige un tipo.' }),
        speedLimit: z.string(),
        geofenceId: z.string(),
        timeStart: z.string(),
        timeEnd: z.string(),
        days: z.number().int().min(1, { message: 'Elige al menos un día.' }).max(ALL_DAYS_MASK),
        devices: z.array(z.string()),
        isActive: z.boolean(),
    })
    .superRefine((values, context) => {
        const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
        if (values.type === 'SPEED_EXCEEDED') {
            const limit = Number(values.speedLimit)
            if (!values.speedLimit || !Number.isFinite(limit) || limit <= 0 || limit > MAX_SPEED_KMH) {
                issue('speedLimit', `Indica un límite entre 1 y ${MAX_SPEED_KMH} km/h.`)
            }
        }
        if ((values.type === 'GEOFENCE_ENTER' || values.type === 'GEOFENCE_EXIT') && !values.geofenceId) {
            issue('geofenceId', 'Elige una geocerca.')
        }
        const hasStart = values.timeStart !== ''
        const hasEnd = values.timeEnd !== ''
        if (hasStart !== hasEnd) issue('timeEnd', 'Indica hora de inicio y de fin, o ninguna.')
        if (values.type === 'OUT_OF_SCHEDULE' && !hasStart) issue('timeStart', 'Indica el horario permitido.')
        if (hasStart && values.timeStart === values.timeEnd) issue('timeEnd', 'Inicio y fin no pueden ser iguales.')
    })

type RuleFormValues = z.infer<typeof ruleSchema>

const EMPTY_VALUES: RuleFormValues = {
    name: '',
    type: '',
    speedLimit: '',
    geofenceId: '',
    timeStart: '',
    timeEnd: '',
    days: ALL_DAYS_MASK,
    devices: [],
    isActive: true,
}

function valuesOf(rule: AlarmRule | null): RuleFormValues {
    if (!rule) return EMPTY_VALUES
    return {
        name: rule.name,
        type: rule.notification_type_code,
        speedLimit: rule.speed_limit ? String(rule.speed_limit) : '',
        geofenceId: rule.geofence_id ?? '',
        timeStart: rule.time_start ?? '',
        timeEnd: rule.time_end ?? '',
        days: rule.days_of_week,
        devices: rule.device_imeis,
        isActive: rule.is_active,
    }
}

function toInput(values: RuleFormValues): AlarmRuleInput {
    const code = values.type as RuleTypeCode
    return {
        name: values.name,
        notification_type_code: code,
        device_imeis: values.devices,
        speed_limit: code === 'SPEED_EXCEEDED' ? Number(values.speedLimit) : null,
        geofence_id: code === 'GEOFENCE_ENTER' || code === 'GEOFENCE_EXIT' ? values.geofenceId : null,
        time_start: values.timeStart || null,
        time_end: values.timeEnd || null,
        days_of_week: values.days,
        is_active: values.isActive,
    }
}

interface RuleModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: (values: AlarmRuleInput) => Promise<unknown>
    loading: boolean
    rule: AlarmRule | null
    types: RuleType[]
    geofences: Geofence[]
    /** El usuario común debe elegir al menos uno de sus vehículos; el admin puede dejar toda la flota. */
    requireDevices: boolean
}

export function RuleModal({ isOpen, onClose, onConfirm, loading, rule, types, geofences, requireDevices }: RuleModalProps) {
    const form = useForm<RuleFormValues>({ resolver: zodResolver(ruleSchema), defaultValues: EMPTY_VALUES })
    const type = useWatch({ control: form.control, name: 'type' })
    const days = useWatch({ control: form.control, name: 'days' })

    useEffect(() => {
        if (isOpen) form.reset(valuesOf(rule))
    }, [isOpen, rule, form])

    const submit = form.handleSubmit(async (values) => {
        if (requireDevices && values.devices.length === 0) {
            form.setError('devices', { type: 'manual', message: 'Elige al menos uno de tus vehículos.' })
            return
        }
        try {
            await onConfirm(toInput(values))
        } catch (error) {
            toast.error(getErrorMessage(error))
        }
    })

    const needsSpeed = type === 'SPEED_EXCEEDED'
    const needsGeofence = type === 'GEOFENCE_ENTER' || type === 'GEOFENCE_EXIT'
    const isSchedule = type === 'OUT_OF_SCHEDULE'

    return (
        <FormDialog
            title={rule ? 'Editar regla' : 'Nueva regla'}
            description="Define cuándo se genera un evento y se avisa al dueño del vehículo."
            isOpen={isOpen}
            onClose={onClose}
            size="md"
            formId={FORM_ID}
            loading={loading}
            submitLabel={rule ? 'Guardar cambios' : 'Crear'}
        >
            <Form {...form}>
                <form id={FORM_ID} onSubmit={submit} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Ej. Límite en ciudad" maxLength={100} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Tipo de aviso</FormLabel>
                                <Select value={field.value} onValueChange={field.onChange} disabled={loading || !!rule}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Elige qué vigilar" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent className="z-[99999]">
                                        {types.map((item) => (
                                            <SelectItem key={item.code} value={item.code}>
                                                {RULE_TYPE_LABELS[item.code] ?? item.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {needsSpeed && (
                        <FormField
                            control={form.control}
                            name="speedLimit"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Límite de velocidad (km/h)</FormLabel>
                                    <FormControl>
                                        <Input disabled={loading} type="number" inputMode="numeric" min={1} max={MAX_SPEED_KMH} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}

                    {needsGeofence && (
                        <FormField
                            control={form.control}
                            name="geofenceId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Geocerca</FormLabel>
                                    <Select value={field.value} onValueChange={field.onChange} disabled={loading}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Elige una zona" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="z-[99999]">
                                            {geofences.map((geofence) => (
                                                <SelectItem key={geofence.id} value={geofence.id}>
                                                    {geofence.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}

                    {type && (
                        <div className="space-y-2">
                            <FormLabel>{isSchedule ? 'Horario permitido' : 'Aplicar solo en este horario (opcional)'}</FormLabel>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField
                                    control={form.control}
                                    name="timeStart"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Input disabled={loading} type="time" aria-label="Desde" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="timeEnd"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Input disabled={loading} type="time" aria-label="Hasta" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>
                    )}

                    <FormField
                        control={form.control}
                        name="days"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Días</FormLabel>
                                <div className="flex gap-1.5" role="group" aria-label="Días de la semana">
                                    {WEEK_DAYS.map((day) => {
                                        const active = (days & day.bit) !== 0
                                        return (
                                            <Button
                                                key={day.bit}
                                                type="button"
                                                size="icon"
                                                variant={active ? 'default' : 'outline'}
                                                className={cn('h-9 w-9', !active && 'text-muted-foreground')}
                                                disabled={loading}
                                                aria-pressed={active}
                                                aria-label={day.label}
                                                onClick={() => field.onChange(active ? days & ~day.bit : days | day.bit)}
                                            >
                                                {day.short}
                                            </Button>
                                        )
                                    })}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="devices"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Vehículos</FormLabel>
                                <DeviceMultiSelect
                                    value={field.value}
                                    onChange={field.onChange}
                                    disabled={loading}
                                    emptyLabel={requireDevices ? 'Elige tus vehículos' : undefined}
                                />
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="isActive"
                        render={({ field }) => (
                            <FormItem className="flex items-center justify-between rounded-md border p-3">
                                <FormLabel className="m-0">Regla activa</FormLabel>
                                <FormControl>
                                    <Switch checked={field.value} onCheckedChange={field.onChange} disabled={loading} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </form>
            </Form>
        </FormDialog>
    )
}
