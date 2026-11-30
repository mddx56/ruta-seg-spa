import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import z from 'zod'

import { DeviceMultiSelect } from '@/components/common/device-multi-select'
import { LocationMenu } from '@/components/common/location-menu'
import { FormDialog } from '@/components/custom/form-dialog'
import { BaseMap, MapControls, useMapInstance } from '@/components/map/base-map'
import { fitToGeofence, GeofenceLayer } from '@/components/map/geofence-layer'
import { GeofenceDrawLayer, type CircleSeed } from '@/components/map/geofence-draw-layer'
// import { LocationSearch } from '@/components/map/location-search'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getErrorMessage } from '@/lib/api-error'
import { drawFeatureFromGeofence, shapeCenter, shapeToInput, type DrawnShape } from '@/lib/geofence-shape'
import type { GeoPoint } from '@/lib/google-maps'
import { DEFAULT_GEOFENCE_COLOR, type Geofence, type GeofenceInput } from '@/types/geofence'
import type { GeofenceAlerts } from '../lib/sync-rules'

const FORM_ID = 'geofence-form'
const MAP_CENTER: [number, number] = [-63.18117, -17.78629]
const MAP_ZOOM = 12
const SEED_CIRCLE_RADIUS_METERS = 100

const geofenceSchema = z.object({
    name: z.string().trim().min(2, { message: 'El nombre debe tener mínimo 2 letras.' }).max(120, { message: 'Máximo 120 letras.' }),
    description: z.string().trim().max(300, { message: 'Máximo 300 letras.' }),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/, { message: 'Elige un color válido.' }),
})

type GeofenceFormValues = z.infer<typeof geofenceSchema>

export interface GeofenceSubmission {
    input: GeofenceInput
    alerts: GeofenceAlerts
}

interface GeofenceModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: (submission: GeofenceSubmission) => Promise<unknown>
    loading: boolean
    geofence: Geofence | null
    others: Geofence[]
    initialAlerts: GeofenceAlerts
    /** El usuario común debe elegir al menos uno de sus vehículos; el admin puede dejar toda la flota. */
    requireDevices: boolean
}

interface SeedCircleButtonProps {
    point: GeoPoint
    onSeed: (seed: CircleSeed) => void
}

function SeedCircleButton({ point, onSeed }: SeedCircleButtonProps) {
    return (
        <Button
            type="button"
            size="sm"
            className="absolute left-1/2 top-[4.25rem] z-[1000] -translate-x-1/2 shadow-md"
            onClick={() =>
                onSeed({ id: Date.now(), center: [point.longitude, point.latitude], radiusMeters: SEED_CIRCLE_RADIUS_METERS })
            }
        >
            Crear círculo de {SEED_CIRCLE_RADIUS_METERS} m aquí
        </Button>
    )
}

function FitToGeofence({ geofence }: { geofence: Geofence | null }) {
    const map = useMapInstance()
    useEffect(() => {
        if (map && geofence) fitToGeofence(map, geofence)
    }, [map, geofence])
    return null
}

export function GeofenceModal({ isOpen, onClose, onConfirm, loading, geofence, others, initialAlerts, requireDevices }: GeofenceModalProps) {
    const [shape, setShape] = useState<DrawnShape | null>(null)
    const [shapeError, setShapeError] = useState(false)
    const [devicesError, setDevicesError] = useState(false)
    const [located, setLocated] = useState<GeoPoint | null>(null)
    const [circleSeed, setCircleSeed] = useState<CircleSeed | null>(null)
    const [alerts, setAlerts] = useState<GeofenceAlerts>(initialAlerts)

    const form = useForm<GeofenceFormValues>({
        resolver: zodResolver(geofenceSchema),
        defaultValues: { name: '', description: '', color: DEFAULT_GEOFENCE_COLOR },
    })

    useEffect(() => {
        if (!isOpen) return
        form.reset({
            name: geofence?.name ?? '',
            description: geofence?.description ?? '',
            color: geofence?.color ?? DEFAULT_GEOFENCE_COLOR,
        })
        setAlerts(initialAlerts)
        setShape(null)
        setShapeError(false)
        setDevicesError(false)
        setLocated(null)
        setCircleSeed(null)
        // initialAlerts cambia de referencia en cada render del padre; solo importa al abrir.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, geofence, form])

    const initialFeature = useMemo(() => (geofence ? drawFeatureFromGeofence(geofence) : null), [geofence])

    const handleShape = (next: DrawnShape | null) => {
        setShape(next)
        if (next) setShapeError(false)
    }

    const submit = form.handleSubmit(async (values) => {
        if (!shape) {
            setShapeError(true)
            return
        }
        if (requireDevices && (alerts.enter || alerts.exit) && alerts.imeis.length === 0) {
            setDevicesError(true)
            return
        }
        const description = values.description.trim()
        try {
            await onConfirm({
                input: { name: values.name, description: description || undefined, color: values.color, ...shapeToInput(shape) },
                alerts,
            })
        } catch (error) {
            toast.error(getErrorMessage(error))
        }
    })

    const alertsDisabled = loading

    return (
        <FormDialog
            title={geofence ? 'Editar geocerca' : 'Nueva geocerca'}
            description="Dibuja la zona en el mapa y, si quieres, elige cuándo avisar."
            isOpen={isOpen}
            onClose={onClose}
            size="xl"
            formId={FORM_ID}
            loading={loading}
            submitLabel={geofence ? 'Guardar cambios' : 'Crear'}
            flush
        >
            <div className="flex h-[70vh] flex-col md:flex-row">
                <div className="order-2 w-full space-y-4 overflow-y-auto border-t p-5 md:order-1 md:w-[22rem] md:shrink-0 md:border-r md:border-t-0">
                    <Form {...form}>
                        <form id={FORM_ID} onSubmit={submit} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nombre</FormLabel>
                                        <FormControl>
                                            <Input disabled={loading} placeholder="Ej. Taller central" maxLength={120} {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Descripción</FormLabel>
                                        <FormControl>
                                            <Textarea disabled={loading} rows={2} maxLength={300} {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="color"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Color</FormLabel>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="color"
                                                disabled={loading}
                                                value={field.value}
                                                onChange={(event) => field.onChange(event.target.value)}
                                                className="h-10 w-14 cursor-pointer rounded-md border bg-transparent p-1"
                                                aria-label="Elegir color"
                                            />
                                            <FormControl>
                                                <Input disabled={loading} className="uppercase" maxLength={7} {...field} />
                                            </FormControl>
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </form>
                    </Form>

                    {shapeError && <p className="text-sm font-medium text-destructive">Dibuja la zona en el mapa antes de guardar.</p>}
                    {shape && (
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm text-muted-foreground">
                                {shape.type === 'CIRCLE' ? `Círculo de ${Math.round(shape.radius)} m` : `Polígono de ${shape.ring.length} vértices`}
                            </p>
                            <LocationMenu point={shapeCenter(shape)} label={form.getValues('name') || undefined} variant="button" />
                        </div>
                    )}

                    <fieldset className="space-y-3 rounded-md border p-3" disabled={alertsDisabled}>
                        <legend className="px-1 text-sm font-medium">Avisarme cuando…</legend>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="alert-enter"
                                checked={alerts.enter}
                                onCheckedChange={(checked) => setAlerts((current) => ({ ...current, enter: checked === true }))}
                            />
                            <Label htmlFor="alert-enter">Un vehículo entre a la zona</Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="alert-exit"
                                checked={alerts.exit}
                                onCheckedChange={(checked) => setAlerts((current) => ({ ...current, exit: checked === true }))}
                            />
                            <Label htmlFor="alert-exit">Un vehículo salga de la zona</Label>
                        </div>
                        {(alerts.enter || alerts.exit) && (
                            <div className="space-y-1.5">
                                <Label>Vehículos</Label>
                                <DeviceMultiSelect
                                    value={alerts.imeis}
                                    onChange={(imeis) => {
                                        setDevicesError(false)
                                        setAlerts((current) => ({ ...current, imeis }))
                                    }}
                                    disabled={alertsDisabled}
                                    emptyLabel={requireDevices ? 'Elige tus vehículos' : undefined}
                                />
                                {devicesError && <p className="text-sm font-medium text-destructive">Elige al menos uno de tus vehículos.</p>}
                            </div>
                        )}
                    </fieldset>
                </div>

                <div className="order-1 h-72 w-full md:order-2 md:h-full md:flex-1">
                    {isOpen && (
                        <BaseMap center={MAP_CENTER} zoom={MAP_ZOOM} className="h-full w-full">
                            <GeofenceLayer geofences={others} hiddenId={geofence?.id} />
                            <FitToGeofence geofence={geofence} />
                            <GeofenceDrawLayer initialFeature={initialFeature} circleSeed={circleSeed} onChange={handleShape} />
                            {/* <LocationSearch onLocate={setLocated} onClear={() => setLocated(null)} /> */}
                            {located && <SeedCircleButton point={located} onSeed={setCircleSeed} />}
                            <MapControls />
                        </BaseMap>
                    )}
                </div>
            </div>
        </FormDialog>
    )
}
