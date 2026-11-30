import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { applyFieldError, getErrorMessage } from "@/lib/api-error";
import { typeVehicleSchema, type TypeVehicle, type TypeVehicleFormValues } from "@/types/schemas";

const FORM_ID = "vehicle-type-form";
const SERVER_FIELDS = [{ name: "name" as const, pattern: /nombre|existe|duplicad/i }];

interface VehicleTypeFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (values: TypeVehicleFormValues) => Promise<unknown>;
    loading: boolean;
    vehicleType?: TypeVehicle;
}

export function VehicleTypeFormDialog({ isOpen, onClose, onConfirm, loading, vehicleType }: VehicleTypeFormDialogProps) {
    const form = useForm<TypeVehicleFormValues>({ resolver: zodResolver(typeVehicleSchema), defaultValues: { name: "" } });

    useEffect(() => {
        if (isOpen) form.reset({ name: vehicleType?.name ?? "" });
    }, [isOpen, vehicleType, form]);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            if (!applyFieldError(form.setError, error, SERVER_FIELDS)) toast.error(getErrorMessage(error));
        }
    });

    return (
        <FormDialog
            title={vehicleType ? "Editar tipo de vehículo" : "Agregar tipo de vehículo"}
            description={vehicleType ? "Actualiza el nombre del tipo." : "Registra un tipo de vehículo nuevo."}
            isOpen={isOpen}
            onClose={onClose}
            formId={FORM_ID}
            loading={loading}
            submitLabel={vehicleType ? "Guardar cambios" : "Crear tipo"}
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
                                    <Input disabled={loading} placeholder="Ej. Automóvil" maxLength={20} {...field} />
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
