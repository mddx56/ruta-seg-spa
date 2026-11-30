import { zodResolver } from "@hookform/resolvers/zod";
import { RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import { FormDialog } from "@/components/custom/form-dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { applyFieldError, getErrorMessage } from "@/lib/api-error";
import { userSchema, type User, type UserFormValues } from "@/types/schemas";

const FORM_ID = "user-form";
const SERVER_FIELDS = [
    { name: "username" as const, pattern: /usuario|username/i },
    { name: "email" as const, pattern: /correo|email/i },
];

const generatePassword = () => Math.floor(1000 + Math.random() * 9000).toString();

const emptyValues = (): UserFormValues => ({ name: "", username: "", email: "", telp_number: "", password: generatePassword(), image_url: "" });

const valuesOf = (user: User): UserFormValues => ({
    name: user.name,
    username: user.username || "",
    email: user.email,
    telp_number: user.telp_number || "",
    image_url: user.image_url || "",
});

function Counter({ value, max }: { value?: string; max: number }) {
    return <span className="text-[10px] text-muted-foreground">{(value ?? "").length}/{max}</span>;
}

interface UserFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (values: UserFormValues) => Promise<unknown>;
    loading: boolean;
    user?: User;
}

export function UserFormDialog({ isOpen, onClose, onConfirm, loading, user }: UserFormDialogProps) {
    const form = useForm<UserFormValues>({ resolver: zodResolver(userSchema), mode: "onChange", defaultValues: emptyValues() });

    useEffect(() => {
        if (isOpen) form.reset(user ? valuesOf(user) : emptyValues());
    }, [isOpen, user, form]);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            if (!applyFieldError(form.setError, error, SERVER_FIELDS)) toast.error(getErrorMessage(error));
        }
    });

    return (
        <FormDialog
            title={user ? "Editar usuario" : "Agregar usuario"}
            description={user ? "Actualiza los datos del usuario." : "Crea una cuenta nueva en el sistema."}
            isOpen={isOpen}
            onClose={onClose}
            size="md"
            formId={FORM_ID}
            loading={loading}
            submitLabel={user ? "Guardar cambios" : "Crear usuario"}
        >
            <Form {...form}>
                <form id={FORM_ID} onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center justify-between">
                                    <FormLabel>Nombre completo</FormLabel>
                                    <Counter value={field.value} max={50} />
                                </div>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Juan Pérez" maxLength={50} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="username"
                        render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center justify-between">
                                    <FormLabel>DNI (nombre de usuario)</FormLabel>
                                    <Counter value={field.value} max={12} />
                                </div>
                                <FormControl>
                                    <Input disabled={loading || !!user} placeholder="Documento de identidad" maxLength={12} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Correo electrónico</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} type="email" placeholder="ejemplo@correo.com" {...field} />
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
                                    <Counter value={field.value} max={8} />
                                </div>
                                <FormControl>
                                    <Input disabled={loading} placeholder="70000000" inputMode="numeric" maxLength={8} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {!user && (
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                    <div className="flex items-center justify-between">
                                        <FormLabel>Contraseña</FormLabel>
                                        <Counter value={field.value} max={20} />
                                    </div>
                                    <FormControl>
                                        <div className="relative">
                                            <Input disabled={loading} type="text" placeholder="Contraseña" maxLength={20} {...field} value={field.value ?? ""} />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                                                disabled={loading}
                                                title="Generar nueva contraseña"
                                                aria-label="Generar nueva contraseña"
                                                onClick={() => form.setValue("password", generatePassword())}
                                            >
                                                <RefreshCw className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </form>
            </Form>
        </FormDialog>
    );
}
