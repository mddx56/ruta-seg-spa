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
import { Input } from "@/components/ui/input";
import { RefreshCw } from "lucide-react";
import { userSchema, UserFormValues } from "@/types/schemas";

interface UserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: UserFormValues) => void;
    loading: boolean;
    initialData?: any;
}

export const UserModal: React.FC<UserModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
}) => {
    const [isMounted, setIsMounted] = useState(false);

    const generateRandomPassword = () => {
        return Math.floor(1000 + Math.random() * 9000).toString();
    };

    const form = useForm<UserFormValues>({
        resolver: zodResolver(userSchema),
        mode: "onChange",
        defaultValues: initialData || {
            name: "",
            username: "", // Campo para el DNI
            email: "",
            telp_number: "",
            role: "user",
            image_url: "",
        },
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (initialData) {
            form.reset({
                ...initialData,
                username: initialData.username || "", // Mapeamos DNI a username
                role: initialData.role || "user",
            });
        } else {
            form.reset({
                name: "",
                username: "",
                email: "",
                telp_number: "",
                password: generateRandomPassword(),
                role: "user",
                image_url: "",
            });
        }
    }, [initialData, form, isOpen]);

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            title={initialData ? "Editar Usuario" : "Agregar Usuario"}
            description={initialData ? "Editar detalles del usuario." : "Agregar un nuevo usuario al sistema."}
            isOpen={isOpen}
            onClose={onClose}
            className="sm:max-w-4xl"
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">

                    {/* FILA 1: Nombre y DNI (Username) */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center justify-between">
                                        <FormLabel>Nombre Completo</FormLabel>
                                        <span className="text-[10px] text-muted-foreground">{(field.value || "").length}/50</span>
                                    </div>
                                    <FormControl>
                                        <Input
                                            disabled={loading}
                                            placeholder="Ej: Juan Pérez"
                                            maxLength={50}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Campo username visualizado como DNI */}
                        <FormField
                            control={form.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center justify-between">
                                        <FormLabel>DNI (Nombre de Usuario)</FormLabel>
                                        <span className="text-[10px] text-muted-foreground">{(field.value || "").length}/12</span>
                                    </div>
                                    <FormControl>
                                        <Input
                                            disabled={loading}
                                            placeholder="Documento de Identidad"
                                            maxLength={12}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </motion.div>

                    {/* FILA 2: Email y Teléfono */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Correo Electrónico</FormLabel>
                                    <FormControl>
                                        <Input disabled={loading} placeholder="ejemplo@correo.com" type="email" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="telp_number"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center justify-between">
                                        <FormLabel>Teléfono</FormLabel>
                                        <span className="text-[10px] text-muted-foreground">{(field.value || "").length}/8</span>
                                    </div>
                                    <FormControl>
                                        <Input
                                            disabled={loading}
                                            placeholder="70000000"
                                            maxLength={8}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </motion.div>

                    {/* FILA 3: Contraseña (Solo Creación) */}
                    {!initialData && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="grid grid-cols-1 md:grid-cols-2 gap-4"
                        >
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <div className="flex items-center justify-between">
                                            <FormLabel>Contraseña</FormLabel>
                                            <span className="text-[10px] text-muted-foreground">{(field.value || "").length}/20</span>
                                        </div>
                                        <FormControl>
                                            <div className="relative">
                                                <Input
                                                    disabled={loading}
                                                    type="text"
                                                    placeholder="Contraseña"
                                                    maxLength={20}
                                                    {...field}
                                                    value={field.value || ""}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                                                    onClick={() => form.setValue("password", generateRandomPassword())}
                                                    disabled={loading}
                                                    title="Generar nueva contraseña"
                                                >
                                                    <RefreshCw className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </motion.div>
                    )}

                    {/* Botones de acción */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="pt-6 space-x-2 flex items-center justify-end w-full"
                    >
                        <Button disabled={loading} variant="outline" onClick={onClose} type="button">
                            Cancelar
                        </Button>
                        <Button disabled={loading} type="submit">
                            {initialData ? "Guardar Cambios" : "Crear Usuario"}
                        </Button>
                    </motion.div>
                </form>
            </Form>
        </Modal>
    );
};