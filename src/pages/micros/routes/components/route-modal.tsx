import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { FormDialog } from "@/components/custom/form-dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { routeSchema, RouteFormValues, Route } from "@/types/micro";
import { getGeofences } from "@/services/micro-geofence-service";
import { RouteMapEditor } from "./route-map-editor";
import { StopsEditor } from "./stops-editor";

interface RouteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: RouteFormValues) => void;
    loading: boolean;
    initialData?: Route | null;
}

const emptyValues: RouteFormValues = {
    name: "",
    description: "",
    map_color: "#2563eb",
    checkpoint_geofence_id: undefined,
    allowed_lap_duration_seconds: undefined,
    max_speed_kmh: undefined,
    max_stop_duration_seconds: undefined,
    geometry: "",
    stops: [],
};

export const RouteModal: React.FC<RouteModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
}) => {

    const { data: geofencesData } = useQuery({
        queryKey: ["micro-geofences", "select"],
        queryFn: () => getGeofences(),
        enabled: isOpen,
    });

    const form = useForm<RouteFormValues>({
        resolver: zodResolver(routeSchema) as any,
        defaultValues: initialData ? {
            name: initialData.name,
            description: initialData.description || "",
            map_color: initialData.map_color || "#2563eb",
            checkpoint_geofence_id: initialData.checkpoint_geofence_id,
            allowed_lap_duration_seconds: initialData.allowed_lap_duration_seconds,
            max_speed_kmh: initialData.max_speed_kmh,
            max_stop_duration_seconds: initialData.max_stop_duration_seconds,
            geometry: initialData.geometry || "",
            stops: initialData.stops || [],
        } : emptyValues,
    });

    const watchedGeometry = form.watch("geometry");
    const watchedStops = form.watch("stops") || [];
    const watchedColor = form.watch("map_color");

    useEffect(() => {
        if (initialData) {
            form.reset({
                name: initialData.name,
                description: initialData.description || "",
                map_color: initialData.map_color || "#2563eb",
                checkpoint_geofence_id: initialData.checkpoint_geofence_id,
                allowed_lap_duration_seconds: initialData.allowed_lap_duration_seconds,
                max_speed_kmh: initialData.max_speed_kmh,
                max_stop_duration_seconds: initialData.max_stop_duration_seconds,
                geometry: initialData.geometry || "",
                stops: initialData.stops || [],
            });
        } else {
            form.reset(emptyValues);
        }
    }, [initialData, form, isOpen]);

    return (
        <FormDialog
            title={initialData ? "Editar Ruta" : "Crear Ruta"}
            description={initialData ? "Editar detalles de la ruta." : "Agregar una nueva ruta de micros."}
            isOpen={isOpen}
            onClose={onClose}
            size="xl"
            formId="route-form"
            loading={loading}
            submitLabel={initialData ? "Guardar cambios" : "Crear ruta"}
        >
            <Form {...form}>
                <form id="route-form" onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                    <FormLabel>Nombre</FormLabel>
                                    <FormControl>
                                        <Input disabled={loading} placeholder="Línea 18" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="map_color"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Color en el Mapa</FormLabel>
                                    <FormControl>
                                        <Input type="color" disabled={loading} className="h-10 p-1" {...field} value={field.value || "#2563eb"} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descripción</FormLabel>
                                <FormControl>
                                    <Textarea disabled={loading} placeholder="Descripción de la ruta" {...field} value={field.value || ""} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="checkpoint_geofence_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Geocerca de Checkpoint (cuenta vueltas)</FormLabel>
                                <Select
                                    disabled={loading}
                                    onValueChange={field.onChange}
                                    value={field.value || undefined}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar geocerca" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {geofencesData?.map((g) => (
                                            <SelectItem key={g.id} value={g.id}>
                                                {g.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                            control={form.control}
                            name="allowed_lap_duration_seconds"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Duración de Vuelta Permitida (seg)</FormLabel>
                                    <FormControl>
                                        <Input type="number" disabled={loading} {...field} value={field.value ?? ""} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="max_speed_kmh"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Velocidad Máxima (km/h)</FormLabel>
                                    <FormControl>
                                        <Input type="number" disabled={loading} {...field} value={field.value ?? ""} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="max_stop_duration_seconds"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Parada Máxima Permitida (seg)</FormLabel>
                                    <FormControl>
                                        <Input type="number" disabled={loading} {...field} value={field.value ?? ""} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div>
                        <FormLabel>Trazado de la Ruta</FormLabel>
                        <div className="h-[350px] w-full rounded-md border overflow-hidden mt-2">
                            <RouteMapEditor
                                initialGeometry={initialData?.geometry}
                                color={watchedColor}
                                onChange={(geometryJson) => form.setValue("geometry", geometryJson, { shouldValidate: true })}
                            />
                        </div>
                        {!watchedGeometry && (
                            <p className="text-sm text-muted-foreground mt-1">Dibuje el trazado en el mapa (opcional).</p>
                        )}
                    </div>

                    <div>
                        <FormLabel>Paradas</FormLabel>
                        <div className="mt-2">
                            <StopsEditor
                                stops={watchedStops}
                                onChange={(stops) => form.setValue("stops", stops, { shouldValidate: true })}
                                disabled={loading}
                            />
                        </div>
                    </div>
                </form>
            </Form>
        </FormDialog>
    );
};
