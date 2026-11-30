import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { PasswordField } from "@/components/common/password-field";
import { PasswordStrength } from "@/components/common/password-strength";
import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const passwordRule = z.string().min(4, "Mínimo 4 caracteres").max(10, "Máximo 10 caracteres");

const schema = z
    .object({ current_password: passwordRule, new_password: passwordRule, confirm_password: z.string() })
    .refine((values) => values.new_password === values.confirm_password, {
        path: ["confirm_password"],
        message: "Las contraseñas no coinciden.",
    });

type ChangePasswordForm = z.infer<typeof schema>;
export type ChangePasswordPayload = Pick<ChangePasswordForm, "current_password" | "new_password">;

const EMPTY: ChangePasswordForm = { current_password: "", new_password: "", confirm_password: "" };

interface ChangePasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    loading: boolean;
    onConfirm: (payload: ChangePasswordPayload) => void;
}

export function ChangePasswordModal({ isOpen, onClose, loading, onConfirm }: ChangePasswordModalProps) {
    const form = useForm<ChangePasswordForm>({ resolver: zodResolver(schema), defaultValues: EMPTY });

    useEffect(() => {
        if (!isOpen) form.reset(EMPTY);
    }, [isOpen, form]);

    return (
        <FormDialog
            title="Cambiar contraseña"
            description="Ingresa tu contraseña actual y la nueva."
            isOpen={isOpen}
            onClose={onClose}
            formId="change-password-form"
            loading={loading}
            submitLabel="Actualizar contraseña"
        >
            <Form {...form}>
                <form id="change-password-form" onSubmit={form.handleSubmit(({ current_password, new_password }) => onConfirm({ current_password, new_password }))} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="current_password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Contraseña actual</FormLabel>
                                <FormControl>
                                    <PasswordField disabled={loading} maxLength={10} autoComplete="current-password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="new_password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nueva contraseña</FormLabel>
                                <FormControl>
                                    <PasswordField disabled={loading} maxLength={10} autoComplete="new-password" {...field} />
                                </FormControl>
                                <PasswordStrength password={field.value} />
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="confirm_password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Repite la nueva contraseña</FormLabel>
                                <FormControl>
                                    <PasswordField disabled={loading} maxLength={10} autoComplete="new-password" {...field} />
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
