import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";

import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api-error";
import type { Color } from "@/types/models";

const DEFAULT_HEX = "#808080";

const colorSchema = z.object({
    name: z.string().trim()
        .min(2, { message: "El nombre debe tener mínimo 2 letras." })
        .max(30, { message: "El nombre no puede tener más de 30 letras." }),
    hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, { message: "Elige un color válido." }),
});

export type ColorFormValues = z.infer<typeof colorSchema>;

interface ColorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (values: ColorFormValues) => Promise<unknown>;
    loading: boolean;
    initialData: Color | null;
}

export function ColorModal({ isOpen, onClose, onConfirm, loading, initialData }: ColorModalProps) {
    const form = useForm<ColorFormValues>({
        resolver: zodResolver(colorSchema),
        defaultValues: { name: "", hex: DEFAULT_HEX },
    });

    useEffect(() => {
        form.reset({ name: initialData?.name ?? "", hex: initialData?.hex ?? DEFAULT_HEX });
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
            title={initialData ? "Editar color" : "Nuevo color"}
            description="El código sirve para mostrar una muestra del color."
            isOpen={isOpen}
            onClose={onClose}
            formId="color-form"
            loading={loading}
            submitLabel={initialData ? "Guardar cambios" : "Crear"}
        >
            <Form {...form}>
                <form id="color-form" onSubmit={submit} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Ej. Rojo" maxLength={30} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="hex"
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
        </FormDialog>
    );
}
