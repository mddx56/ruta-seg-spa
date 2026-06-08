import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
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
import { Textarea } from "@/components/ui/textarea";
import { deviceUninstallSchema, DeviceUninstallFormValues } from "@/types/schemas";

interface UninstallModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: DeviceUninstallFormValues) => void;
    loading: boolean;
    imei?: string;
}

export const UninstallModal: React.FC<UninstallModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    imei,
}) => {
    const [isMounted, setIsMounted] = useState(false);

    const form = useForm<DeviceUninstallFormValues>({
        resolver: zodResolver(deviceUninstallSchema),
        mode: "onChange",
        defaultValues: {
            removal_reason: "",
        },
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (!isOpen) {
            form.reset({
                removal_reason: "",
            });
        }
    }, [isOpen, form]);

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            title="Desinstalar Dispositivo"
            description={`¿Está seguro de desinstalar el dispositivo con IMEI: ${imei}?`}
            isOpen={isOpen}
            onClose={onClose}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <FormField
                            control={form.control}
                            name="removal_reason"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Razón de Desinstalación</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            disabled={loading}
                                            placeholder="Ej: DAÑO, Mantenimiento, Cambio de vehículo, etc."
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="pt-6 space-x-2 flex items-center justify-end w-full"
                    >
                        <Button disabled={loading} variant="outline" onClick={onClose} type="button">
                            Cancelar
                        </Button>
                        <Button disabled={loading} type="submit" variant="destructive">
                            Desinstalar
                        </Button>
                    </motion.div>
                </form>
            </Form>
        </Modal>
    );
};
