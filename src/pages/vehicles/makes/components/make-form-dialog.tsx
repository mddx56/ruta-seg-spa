import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { applyFieldError, getErrorMessage } from "@/lib/api-error";
import { makeSchema, type Make, type MakeFormValues } from "@/types/makes";

const FORM_ID = "make-form";
const SERVER_FIELDS = [{ name: "name" as const, pattern: /nombre|existe|duplicad/i }];

interface MakeFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (values: MakeFormValues) => Promise<unknown>;
    loading: boolean;
    make?: Make;
}

export function MakeFormDialog({ isOpen, onClose, onConfirm, loading, make }: MakeFormDialogProps) {
    const form = useForm<MakeFormValues>({ resolver: zodResolver(makeSchema), defaultValues: { name: "" } });

    useEffect(() => {
        if (isOpen) form.reset({ name: make?.name ?? "" });
    }, [isOpen, make, form]);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            if (!applyFieldError(form.setError, error, SERVER_FIELDS)) toast.error(getErrorMessage(error));
        }
    });

    return (
        <FormDialog
            title={make ? "Editar marca" : "Agregar marca"}
            description={make ? "Actualiza el nombre de la marca." : "Registra una marca nueva."}
            isOpen={isOpen}
            onClose={onClose}
            formId={FORM_ID}
            loading={loading}
            submitLabel={make ? "Guardar cambios" : "Crear marca"}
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
                                    <Input disabled={loading} placeholder="Ej. Toyota" maxLength={50} {...field} />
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
