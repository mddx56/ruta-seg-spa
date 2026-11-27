import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/custom/modal";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
    isChassisRequired,
    isGoogleLoginEnabled,
    isPlateRequired,
    Tenant,
    TenantFormValues,
    TenantPayload,
    tenantSchema,
} from "@/types/tenants";

interface TenantModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (payload: TenantPayload) => void;
    loading: boolean;
    initialData: Tenant | null;
}

const emptyValues: TenantFormValues = {
    slug: "",
    name: "",
    domains: "",
    notifications_api_key: "",
    plate_required: true,
    chassis_required: false,
    google_login: false,
    app_name: "",
    logo_url: "",
    primary_color: "",
    secondary_color: "",
};

function toFormValues(tenant: Tenant): TenantFormValues {
    const branding = tenant.settings?.branding ?? {};
    return {
        slug: tenant.slug,
        name: tenant.name,
        domains: (tenant.domains ?? []).join(", "),
        notifications_api_key: "",
        plate_required: isPlateRequired(tenant.settings),
        chassis_required: isChassisRequired(tenant.settings),
        google_login: isGoogleLoginEnabled(tenant.settings),
        app_name: branding.app_name ?? "",
        logo_url: branding.logo_url ?? "",
        primary_color: branding.primary_color ?? "",
        secondary_color: branding.secondary_color ?? "",
    };
}

function toPayload(values: TenantFormValues, isEdit: boolean): TenantPayload {
    const apiKey = values.notifications_api_key.trim();
    return {
        slug: isEdit ? undefined : values.slug,
        name: values.name.trim(),
        domains: values.domains
            .split(/[\s,]+/)
            .map((domain) => domain.trim().toLowerCase())
            .filter(Boolean),
        // La API nunca devuelve la key: vacía en edición significa "no cambiar".
        notifications_api_key: apiKey || undefined,
        settings: {
            vehicle: {
                plate_required: values.plate_required,
                chassis_required: values.chassis_required,
            },
            auth: { google_login: values.google_login },
            branding: {
                app_name: values.app_name || undefined,
                logo_url: values.logo_url || undefined,
                primary_color: values.primary_color || undefined,
                secondary_color: values.secondary_color || undefined,
            },
        },
    };
}

export function TenantModal({ isOpen, onClose, onConfirm, loading, initialData }: TenantModalProps) {
    const isEdit = !!initialData;

    const form = useForm<TenantFormValues>({
        resolver: zodResolver(tenantSchema) as any,
        defaultValues: emptyValues,
    });

    useEffect(() => {
        form.reset(initialData ? toFormValues(initialData) : emptyValues);
    }, [initialData, form, isOpen]);

    const onSubmit = (values: TenantFormValues) => onConfirm(toPayload(values, isEdit));

    const textField = (
        name: keyof TenantFormValues,
        label: string,
        options: { placeholder?: string; description?: string; disabled?: boolean; type?: string } = {}
    ) => (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <Input
                            {...field}
                            value={(field.value as string) ?? ""}
                            type={options.type ?? "text"}
                            placeholder={options.placeholder}
                            disabled={loading || options.disabled}
                        />
                    </FormControl>
                    {options.description && <FormDescription>{options.description}</FormDescription>}
                    <FormMessage />
                </FormItem>
            )}
        />
    );

    const switchField = (name: keyof TenantFormValues, label: string, description: string) => (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 rounded-md border p-3">
                    <div className="space-y-0.5">
                        <FormLabel>{label}</FormLabel>
                        <FormDescription>{description}</FormDescription>
                    </div>
                    <FormControl>
                        <Switch checked={!!field.value} onCheckedChange={field.onChange} disabled={loading} />
                    </FormControl>
                </FormItem>
            )}
        />
    );

    return (
        <Modal
            title={isEdit ? "Editar empresa" : "Nueva empresa"}
            description={isEdit ? `Slug: ${initialData?.slug}` : "Alta de una empresa en la plataforma."}
            isOpen={isOpen}
            onClose={onClose}
            className="max-h-[90vh] overflow-y-auto sm:max-w-xl"
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        {textField("slug", "Slug", {
                            placeholder: "vian",
                            description: "No se puede cambiar después.",
                            disabled: isEdit,
                        })}
                        {textField("name", "Nombre", { placeholder: "Vian" })}
                    </div>
                    {textField("domains", "Dominios", {
                        placeholder: "app.vian.com, vian.com",
                        description: "Separados por coma. El SPA en esos dominios entra directo a esta empresa.",
                    })}
                    {textField("notifications_api_key", "API key de notificaciones", {
                        type: "password",
                        placeholder: initialData?.has_notifications_api_key ? "•••••••• (configurada)" : "Sin configurar",
                        description: isEdit ? "Dejar vacío para no cambiarla." : "La usa motos-socket para las push.",
                    })}

                    <Separator />
                    <p className="text-sm font-medium">Reglas</p>
                    {switchField("plate_required", "Placa obligatoria", "Al registrar vehículos.")}
                    {switchField("chassis_required", "Chasis obligatorio", "Al registrar vehículos.")}
                    {switchField("google_login", "Login con Google", "Muestra el botón de Google en el login.")}

                    <Separator />
                    <p className="text-sm font-medium">Marca</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {textField("app_name", "Nombre de la app", { placeholder: "Vian GPS" })}
                        {textField("logo_url", "URL del logo", { placeholder: "https://..." })}
                        {textField("primary_color", "Color primario", { placeholder: "#0F766E" })}
                        {textField("secondary_color", "Color secundario", { placeholder: "#F59E0B" })}
                    </div>

                    <div className="flex w-full items-center justify-end space-x-2 pt-4">
                        <Button disabled={loading} variant="outline" onClick={onClose} type="button">
                            Cancelar
                        </Button>
                        <Button disabled={loading} type="submit">
                            {isEdit ? "Guardar cambios" : "Crear"}
                        </Button>
                    </div>
                </form>
            </Form>
        </Modal>
    );
}
