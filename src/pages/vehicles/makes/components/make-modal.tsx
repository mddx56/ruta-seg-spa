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
import { makeSchema, MakeFormValues } from "@/types/makes";

interface MakeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: MakeFormValues) => void;
    loading: boolean;
    initialData?: any;
}

export const MakeModal: React.FC<MakeModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
}) => {
    const [isMounted, setIsMounted] = useState(false);

    const form = useForm<MakeFormValues>({
        resolver: zodResolver(makeSchema),
        defaultValues: initialData || {
            name: "",
        },
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (initialData) {
            form.reset(initialData);
        } else {
            form.reset({
                name: "",
            });
        }
    }, [initialData, form, isOpen]);

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            title={initialData ? "Editar Marca" : "Crear Marca"}
            description={initialData ? "Editar detalles." : "Agregar nueva marca."}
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
                                    <Input disabled={loading} placeholder="Nombre" {...field} maxLength={50} />
                                </FormControl>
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
