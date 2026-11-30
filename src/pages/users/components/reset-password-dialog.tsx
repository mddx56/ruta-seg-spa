import { zodResolver } from "@hookform/resolvers/zod";
import { RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormDialog } from "@/components/custom/form-dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { User } from "@/types/schemas";

const FORM_ID = "reset-password-form";
const schema = z.object({ new_password: z.string().min(4, "Mínimo 4 caracteres") });
type ResetValues = z.infer<typeof schema>;

const generatePassword = () => Math.floor(1000 + Math.random() * 9000).toString();

interface ResetPasswordDialogProps {
    user: User | null;
    onClose: () => void;
    onConfirm: (values: ResetValues) => void;
    loading: boolean;
}

export function ResetPasswordDialog({ user, onClose, onConfirm, loading }: ResetPasswordDialogProps) {
    const form = useForm<ResetValues>({ resolver: zodResolver(schema), defaultValues: { new_password: generatePassword() } });

    useEffect(() => {
        if (user) form.reset({ new_password: generatePassword() });
    }, [user, form]);

    return (
        <FormDialog
            title="Resetear contraseña"
            description={user ? `Ingresa una nueva contraseña para ${user.name}.` : "Ingresa una nueva contraseña."}
            isOpen={!!user}
            onClose={onClose}
            formId={FORM_ID}
            loading={loading}
            submitLabel="Guardar contraseña"
        >
            <Form {...form}>
                <form id={FORM_ID} onSubmit={form.handleSubmit(onConfirm)}>
                    <FormField
                        control={form.control}
                        name="new_password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nueva contraseña</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <Input type="text" placeholder="Mínimo 4 caracteres" disabled={loading} {...field} />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                                            disabled={loading}
                                            title="Generar nueva contraseña"
                                            aria-label="Generar nueva contraseña"
                                            onClick={() => form.setValue("new_password", generatePassword())}
                                        >
                                            <RefreshCw className="h-4 w-4" />
                                        </Button>
                                    </div>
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
