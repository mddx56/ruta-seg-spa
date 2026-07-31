import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/custom/modal";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { geofenceSchema, GeofenceFormValues, Geofence } from "@/types/micro";
import { GeofenceMap } from "./geofence-map";

interface GeofenceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: GeofenceFormValues) => void;
    loading: boolean;
    initialData?: Geofence | null;
}

export const GeofenceModal: React.FC<GeofenceModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
}) => {
    const [isMounted, setIsMounted] = useState(false);

    const form = useForm<GeofenceFormValues>({
        resolver: zodResolver(geofenceSchema) as any,
        defaultValues: initialData ? {
            name: initialData.name,
            type: initialData.type,
            radius: initialData.radius ?? undefined,
            points: initialData.points,
        } : {
            name: "",
            type: "CIRCLE",
            radius: undefined,
            points: [],
        },
    });

    const watchedType = form.watch("type");
    const watchedPoints = form.watch("points");

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (initialData) {
            form.reset({
                name: initialData.name,
                type: initialData.type,
                radius: initialData.radius ?? undefined,
                points: initialData.points,
            });
        } else {
            form.reset({ name: "", type: "CIRCLE", radius: undefined, points: [] });
        }
    }, [initialData, form, isOpen]);

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            title={initialData ? "Editar Geocerca" : "Crear Geocerca"}
            description={initialData ? "Editar detalles y forma." : "Definir una nueva geocerca de checkpoint."}
            isOpen={isOpen}
            onClose={onClose}
            className="sm:max-w-4xl"
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre</FormLabel>
                                    <FormControl>
                                        <Input disabled={loading} placeholder="Checkpoint Terminal" {...field} />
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
                                    <FormLabel>Tipo</FormLabel>
                                    <Select
                                        disabled={loading || !!initialData}
                                        onValueChange={(v) => {
                                            field.onChange(v);
                                            form.setValue("points", []);
                                            form.setValue("radius", undefined);
                                        }}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccionar tipo" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="CIRCLE">Círculo</SelectItem>
                                            <SelectItem value="POLYGON">Polígono</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div>
                        <FormLabel>
                            {watchedType === "CIRCLE" ? "Dibujar círculo en el mapa" : "Dibujar polígono en el mapa"}
                        </FormLabel>
                        <div className="h-[400px] w-full rounded-md border overflow-hidden mt-2">
                            <GeofenceMap
                                type={watchedType}
                                initialPoints={initialData?.points}
                                initialRadius={initialData?.radius}
                                onChange={(points, radius) => {
                                    form.setValue("points", points, { shouldValidate: true });
                                    if (radius !== undefined) form.setValue("radius", radius);
                                }}
                            />
                        </div>
                        {(!watchedPoints || watchedPoints.length === 0) && (
                            <p className="text-sm text-destructive mt-1">Dibuje la geocerca en el mapa.</p>
                        )}
                    </div>

                    <div className="pt-6 space-x-2 flex items-center justify-end w-full">
                        <Button disabled={loading} variant="outline" onClick={onClose} type="button">
                            Cancelar
                        </Button>
                        <Button disabled={loading} type="submit">
                            {initialData ? "Guardar Cambios" : "Crear"}
                        </Button>
                    </div>
                </form>
            </Form>
        </Modal>
    );
};
