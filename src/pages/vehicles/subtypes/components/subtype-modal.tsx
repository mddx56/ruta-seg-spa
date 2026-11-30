import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";

import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api-error";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Subtype } from "@/types/models";

const subtypeSchema = z.object({
    name: z.string().trim()
        .min(2, { message: "El nombre debe tener mínimo 2 letras." })
        .max(30, { message: "El nombre no puede tener más de 30 letras." }),
    vehicle_type_id: z.string().min(1, { message: "Elige el tipo de vehículo." }),
});

export type SubtypeFormValues = z.infer<typeof subtypeSchema>;

interface SubtypeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (values: SubtypeFormValues) => Promise<unknown>;
    loading: boolean;
    initialData: Subtype | null;
    vehicleTypes: Array<{ id: string; name: string }>;
}

const emptyValues: SubtypeFormValues = { name: "", vehicle_type_id: "" };

export function SubtypeModal({ isOpen, onClose, onConfirm, loading, initialData, vehicleTypes }: SubtypeModalProps) {
    const form = useForm<SubtypeFormValues>({ resolver: zodResolver(subtypeSchema), defaultValues: emptyValues });

    useEffect(() => {
        form.reset(initialData ? { name: initialData.name, vehicle_type_id: initialData.vehicle_type_id ?? "" } : emptyValues);
    }, [initialData, isOpen, form]);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    });

    return (
        <FormDialog
            title={initialData ? "Editar subtipo" : "Nuevo subtipo"}
            description={initialData ? "Editar detalles." : "Agregar nuevo subtipo."}
            isOpen={isOpen}
            onClose={onClose}
            formId="subtype-form"
            loading={loading}
            submitLabel={initialData ? "Guardar cambios" : "Crear"}
        >
            <Form {...form}>
                <form id="subtype-form" onSubmit={submit} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="vehicle_type_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Tipo de vehículo</FormLabel>
                                <Select disabled={loading} value={field.value} onValueChange={field.onChange}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar tipo" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {vehicleTypes.map((type) => (
                                            <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Nombre" maxLength={30} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </form>
            </Form>
        </FormDialog>
    );
}
