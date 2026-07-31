import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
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
import { vehicleRouteSchema, VehicleRouteFormValues, VehicleRoute } from "@/types/micro";
import { getRoutes } from "@/services/micro-route-service";
import { getVehiclesSimple } from "@/services/vehicle-service";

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
    const [isMounted, setIsMounted] = useState(false);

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
        resolver: zodResolver(vehicleRouteSchema) as any,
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
        setIsMounted(true);
    }, []);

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

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            title={initialData ? "Editar Asignación" : "Asignar Micro a Ruta"}
            description={initialData ? "Cambiar ruta o pin del micro." : "Asignar un micro existente a una ruta con su pin."}
            isOpen={isOpen}
            onClose={onClose}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">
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

                    <div className="pt-6 space-x-2 flex items-center justify-end w-full">
                        <Button disabled={loading} variant="outline" onClick={onClose} type="button">
                            Cancelar
                        </Button>
                        <Button disabled={loading} type="submit">
                            {initialData ? "Guardar Cambios" : "Asignar"}
                        </Button>
                    </div>
                </form>
            </Form>
        </Modal>
    );
};
