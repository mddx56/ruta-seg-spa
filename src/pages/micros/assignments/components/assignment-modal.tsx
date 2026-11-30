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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { vehicleRouteSchema, VehicleRouteFormValues, VehicleRoute } from "@/types/micro";
import { getRoutes } from "@/services/micro-route-service";
import { getVehiclesSimple } from "@/services/vehicle-service";

const FORM_ID = "assignment-form";

interface AssignmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: VehicleRouteFormValues) => void;
    loading: boolean;
    initialData?: VehicleRoute | null;
}

export const AssignmentModal: React.FC<AssignmentModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
}) => {
    const { data: routesData } = useQuery({
        queryKey: ["micro-routes", "select"],
        queryFn: () => getRoutes(),
        enabled: isOpen,
    });

    const { data: vehiclesData } = useQuery({
        queryKey: ["vehicles", "simple", "assignment-modal"],
        queryFn: () => getVehiclesSimple(),
        enabled: isOpen,
    });

    const form = useForm<VehicleRouteFormValues>({
        resolver: zodResolver(vehicleRouteSchema),
        defaultValues: initialData ? {
            vehicle_id: initialData.vehicle_id,
            route_id: initialData.route_id,
            pin_number: initialData.pin_number,
            assigned_at: initialData.assigned_at,
        } : {
            vehicle_id: "",
            route_id: "",
            pin_number: "",
            assigned_at: undefined,
        },
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                vehicle_id: initialData.vehicle_id,
                route_id: initialData.route_id,
                pin_number: initialData.pin_number,
                assigned_at: initialData.assigned_at,
            });
        } else {
            form.reset({ vehicle_id: "", route_id: "", pin_number: "", assigned_at: undefined });
        }
    }, [initialData, form, isOpen]);

    return (
        <FormDialog
            title={initialData ? "Editar Asignación" : "Asignar Micro a Ruta"}
            description={initialData ? "Cambiar ruta o pin del micro." : "Asignar un micro existente a una ruta con su pin."}
            isOpen={isOpen}
            onClose={onClose}
            size="md"
            formId={FORM_ID}
            loading={loading}
            submitLabel={initialData ? "Guardar Cambios" : "Asignar"}
        >
            <Form {...form}>
                <form id={FORM_ID} onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="vehicle_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Micro</FormLabel>
                                <Select
                                    disabled={loading}
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar micro" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {vehiclesData?.data?.map((v) => (
                                            <SelectItem key={v.id} value={v.id}>
                                                {v.placa} — {v.make_name} {v.model_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="route_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ruta</FormLabel>
                                    <Select
                                        disabled={loading}
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccionar ruta" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {routesData?.map((r) => (
                                                <SelectItem key={r.id} value={r.id}>
                                                    {r.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="pin_number"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Número de Pin</FormLabel>
                                    <FormControl>
                                        <Input disabled={loading} placeholder="4" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </form>
            </Form>
        </FormDialog>
    );
};
