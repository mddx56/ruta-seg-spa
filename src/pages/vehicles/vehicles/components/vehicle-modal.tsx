import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/common/searchable-select";
import { VehiclePhotos } from "@/components/photos/vehicle-photos";
import { usePublicTenant } from "@/hooks/use-public-tenant";
import { applyFieldError, getErrorMessage } from "@/lib/api-error";
import { userService } from "@/services/user-service";
import { isChassisRequired, isPlateRequired } from "@/types/tenants";
import { buildVehicleSchema, type VehicleFormValues } from "@/types/vehicles";
import { VehicleCatalogFields } from "./vehicle-catalog-fields";
import { VehicleHistory } from "./vehicle-history";

interface VehicleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: VehicleFormValues) => Promise<unknown> | void;
    loading: boolean;
    initialData?: any;
    // Cuando existe, el que edita es el dueño: no elige usuario y no cambia placa ni chasis ya registrados.
    selfUserId?: string;
}

const currentYear = () => new Date().getFullYear();

function toFormValues(vehicle: any, selfUserId?: string): VehicleFormValues {
    return {
        placa: vehicle?.placa ?? "",
        description: vehicle?.description ?? "",
        chasis: vehicle?.chasis ?? "",
        color: vehicle?.color ?? "",
        year: vehicle?.year ?? currentYear(),
        km_liter: vehicle?.km_liter ?? undefined,
        user_id: vehicle?.user?.id ?? selfUserId ?? "",
        model_id: vehicle?.model?.id ?? "",
    };
}

const SERVER_FIELDS = [
    { name: "placa" as const, pattern: /placa/i },
    { name: "chasis" as const, pattern: /chasis|chassis/i },
];

export const VehicleModal: React.FC<VehicleModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
    selfUserId,
}) => {
    const { data: usersData } = useQuery({
        queryKey: ["users", "simple"],
        queryFn: () => userService.getSimpleUsers(),
        enabled: isOpen && !selfUserId,
    });

    const { data: publicTenant } = usePublicTenant();
    const plateRequired = isPlateRequired(publicTenant?.settings);
    const chassisRequired = isChassisRequired(publicTenant?.settings);
    const schema = useMemo(
        () => buildVehicleSchema({ plateRequired, chassisRequired }),
        [plateRequired, chassisRequired],
    );

    const form = useForm<VehicleFormValues>({
        resolver: zodResolver(schema),
        defaultValues: toFormValues(initialData, selfUserId),
    });

    useEffect(() => {
        form.reset(toFormValues(initialData, selfUserId));
    }, [initialData, selfUserId, isOpen, form]);

    const userOptions = useMemo(
        () =>
            (usersData?.data ?? []).map((user) => ({
                value: user.id,
                label: user.name,
                description: user.username,
            })),
        [usersData],
    );

    const lockPlate = !!selfUserId && !!initialData?.placa;
    const lockChassis = !!selfUserId && !!initialData?.chasis;

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            if (!applyFieldError(form.setError, error, SERVER_FIELDS)) {
                toast.error(getErrorMessage(error));
            }
        }
    });

    return (
        <FormDialog
            title={initialData ? "Editar Vehículo" : "Crear Vehículo"}
            description={initialData ? "Editar detalles." : "Agregar nuevo vehículo."}
            isOpen={isOpen}
            onClose={onClose}
            size="lg"
            formId="vehicle-form"
            loading={loading}
            submitLabel={initialData ? "Guardar Cambios" : "Crear"}
        >
            <Form {...form}>
                <form id="vehicle-form" onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="placa"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Placa {!plateRequired && <span className="text-xs font-normal text-muted-foreground">(Opcional)</span>}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            disabled={loading || lockPlate}
                                            placeholder={plateRequired ? "1234ABC" : "Sin placa"}
                                            maxLength={8}
                                            {...field}
                                            onChange={(event) => field.onChange(event.target.value.toUpperCase())}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="year"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Año</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            disabled={loading}
                                            placeholder={String(currentYear())}
                                            value={field.value ?? ""}
                                            onChange={(event) =>
                                                field.onChange(event.target.value === "" ? undefined : Number(event.target.value))
                                            }
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="chasis"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Chasis (VIN) {!chassisRequired && <span className="text-xs font-normal text-muted-foreground">(Opcional)</span>}
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        disabled={loading || lockChassis}
                                        placeholder="Ingrese el Chasis o VIN"
                                        maxLength={20}
                                        {...field}
                                        onChange={(event) => field.onChange(event.target.value.toUpperCase())}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <VehicleCatalogFields form={form} loading={loading} />

                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descripción</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Descripción" maxLength={200} {...field} value={field.value ?? ""} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {!selfUserId && (
                        <FormField
                            control={form.control}
                            name="user_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Usuario</FormLabel>
                                    <SearchableSelect
                                        options={userOptions}
                                        value={field.value}
                                        onChange={field.onChange}
                                        placeholder="Seleccionar usuario"
                                        searchPlaceholder="Buscar usuario…"
                                        disabled={loading}
                                    />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}

                    {initialData?.id ? (
                        <VehiclePhotos vehicleId={initialData.id} />
                    ) : (
                        <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
                            Podrás agregar fotos del vehículo después de guardarlo.
                        </p>
                    )}

                    {initialData?.id && !selfUserId && <VehicleHistory vehicleId={initialData.id} />}
                </form>
            </Form>
        </FormDialog>
    );
};
