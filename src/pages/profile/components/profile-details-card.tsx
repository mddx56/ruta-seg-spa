import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, Pencil, Phone, User as UserIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useBlocker } from "react-router-dom";
import { z } from "zod";

import { CopyButton } from "@/components/common/copy-button";
import { AlertModal } from "@/components/custom/alert-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { User } from "@/types/auth";

const schema = z.object({
    name: z.string().trim().min(2, "Nombre es requerido").max(20, "Máximo 20 caracteres"),
    username: z
        .string()
        .trim()
        .min(1, "Username es requerido")
        .max(12, "Máximo 12 caracteres")
        .regex(/^[a-zA-Z0-9]*$/, "Solo letras y números, sin espacios ni caracteres especiales"),
    telp_number: z.string().trim().regex(/^\d{1,8}$/, "Teléfono: solo números (máx 8)"),
    email: z.string().email("Email inválido"),
});

export type UpdateMePayload = z.infer<typeof schema>;

const valuesOf = (user: User): UpdateMePayload => ({
    name: user.name || "",
    username: user.username || "",
    telp_number: user.telp_number || "",
    email: user.email || "",
});

function InfoRow({ icon: Icon, label, copyValue, children }: { icon: LucideIcon; label: string; copyValue?: string; children: ReactNode }) {
    return (
        <div className="flex items-center gap-3 py-3">
            <div className="rounded-md bg-muted p-2 text-muted-foreground">
                <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="truncate text-sm font-medium">{children}</dd>
            </div>
            {copyValue && <CopyButton value={copyValue} label={label.toLowerCase()} />}
        </div>
    );
}

interface ProfileDetailsCardProps {
    user: User;
    onSave: (payload: UpdateMePayload) => Promise<unknown>;
}

export function ProfileDetailsCard({ user, onSave }: ProfileDetailsCardProps) {
    const [editing, setEditing] = useState(false);
    const [discardOpen, setDiscardOpen] = useState(false);
    const form = useForm<UpdateMePayload>({ resolver: zodResolver(schema), defaultValues: valuesOf(user) });
    const { isDirty, isSubmitting } = form.formState;

    const blocker = useBlocker(editing && isDirty);

    useEffect(() => {
        if (!editing || !isDirty) return;
        const warn = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [editing, isDirty]);

    const startEditing = () => {
        form.reset(valuesOf(user));
        setEditing(true);
    };

    const stopEditing = () => {
        form.reset(valuesOf(user));
        setEditing(false);
    };

    const cancel = () => (isDirty ? setDiscardOpen(true) : stopEditing());

    const submit = form.handleSubmit(async (values) => {
        try {
            await onSave(values);
            setEditing(false);
        } catch {
            // el error ya se muestra con un aviso; el formulario sigue abierto
        }
    });

    return (
        <Card>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1.5">
                    <CardTitle>Información personal</CardTitle>
                    <CardDescription>Los datos con los que te identificas en la plataforma.</CardDescription>
                </div>
                {!editing && (
                    <Button size="sm" variant="outline" onClick={startEditing}>
                        <Pencil className="mr-2 h-4 w-4" /> Editar
                    </Button>
                )}
            </CardHeader>

            {editing ? (
                <Form {...form}>
                    <form onSubmit={submit}>
                        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nombre</FormLabel>
                                        <FormControl>
                                            <Input disabled={isSubmitting} maxLength={20} {...field} />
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
                                        <FormLabel>Nombre de usuario</FormLabel>
                                        <FormControl>
                                            <Input
                                                disabled={isSubmitting}
                                                maxLength={12}
                                                {...field}
                                                onChange={(event) => field.onChange(event.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12))}
                                            />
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
                                        <FormLabel>Correo</FormLabel>
                                        <FormControl>
                                            <Input
                                                disabled={isSubmitting}
                                                type="email"
                                                {...field}
                                                onChange={(event) => field.onChange(event.target.value.trim())}
                                            />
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
                                        <FormLabel>Teléfono</FormLabel>
                                        <FormControl>
                                            <Input
                                                disabled={isSubmitting}
                                                inputMode="numeric"
                                                maxLength={8}
                                                {...field}
                                                onChange={(event) => field.onChange(event.target.value.replace(/\D/g, "").slice(0, 8))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                        <CardFooter className="justify-end gap-2">
                            <Button type="button" variant="outline" disabled={isSubmitting} onClick={cancel}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isSubmitting || !isDirty}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Guardar cambios
                            </Button>
                        </CardFooter>
                    </form>
                </Form>
            ) : (
                <CardContent>
                    <dl className="divide-y">
                        <InfoRow icon={UserIcon} label="Nombre de usuario" copyValue={user.username ?? undefined}>
                            {user.username || <span className="text-muted-foreground">No configurado</span>}
                        </InfoRow>
                        <InfoRow icon={Mail} label="Correo electrónico" copyValue={user.email}>{user.email}</InfoRow>
                        <InfoRow icon={Phone} label="Teléfono" copyValue={user.telp_number || undefined}>
                            {user.telp_number || <span className="text-muted-foreground">No registrado</span>}
                        </InfoRow>
                    </dl>
                </CardContent>
            )}

            <AlertModal
                isOpen={discardOpen || blocker.state === "blocked"}
                onClose={() => {
                    setDiscardOpen(false);
                    if (blocker.state === "blocked") blocker.reset();
                }}
                onConfirm={() => {
                    setDiscardOpen(false);
                    stopEditing();
                    if (blocker.state === "blocked") blocker.proceed();
                }}
                loading={false}
                title="¿Descartar los cambios?"
                description="Modificaste tus datos y todavía no los guardaste."
                cancelLabel="Seguir editando"
                confirmLabel="Descartar"
            />
        </Card>
    );
}
