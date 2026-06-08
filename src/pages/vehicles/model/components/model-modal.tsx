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
import { modelSchema, ModelFormValues } from "@/types/models";
import { getMakes } from "@/services/make-service";
import { getVehicleTypes } from "@/services/vehicletype-service";

interface ModelModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: ModelFormValues) => void;
    loading: boolean;
    initialData?: any;
}

export const ModelModal: React.FC<ModelModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
}) => {
    const [isMounted, setIsMounted] = useState(false);

    const { data: makesData } = useQuery({
        queryKey: ["makes"],
        queryFn: getMakes,
    });

    const { data: vehicleTypesData } = useQuery({
        queryKey: ["vehicleTypes"],
        queryFn: getVehicleTypes,
    });

    const form = useForm<ModelFormValues>({
        resolver: zodResolver(modelSchema),
        defaultValues: initialData ? {
            name: initialData.name,
            make_id: initialData.make.id,
            vehicle_type_id: initialData.vehicle_type.id,
        } : {
            name: "",
            make_id: "",
            vehicle_type_id: "",
        },
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (initialData) {
            form.reset({
                name: initialData.name,
                make_id: initialData.make.id,
                vehicle_type_id: initialData.vehicle_type.id,
            });
        } else {
            form.reset({
                name: "",
                make_id: "",
                vehicle_type_id: "",
            });
        }
    }, [initialData, form, isOpen]);

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            title={initialData ? "Editar Modelo" : "Crear Modelo"}
            description={initialData ? "Editar detalles." : "Agregar nuevo modelo."}
            isOpen={isOpen}
            onClose={onClose}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Nombre" {...field} maxLength={20} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="make_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Marca</FormLabel>
                                <Select
                                    disabled={loading}
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar marca" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {makesData?.data?.map((make) => (
                                            <SelectItem key={make.id} value={make.id}>
                                                {make.name}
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
                        name="vehicle_type_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Tipo de Vehículo</FormLabel>
                                <Select
                                    disabled={loading}
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar tipo" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {vehicleTypesData?.data?.map((type) => (
                                            <SelectItem key={type.id} value={type.id}>
                                                {type.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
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
