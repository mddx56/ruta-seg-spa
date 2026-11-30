import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import { SearchableSelect } from "@/components/common/searchable-select";
import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api-error";
import { deviceService } from "@/services/device-service";
import { getVehiclesSimple } from "@/services/vehicle-service";
import { deviceInstallationSchema, type DeviceInstallationFormValues } from "@/types/schemas";

const FORM_ID = "install-form";
const EMPTY: DeviceInstallationFormValues = { imei: "", vehicle_id: "", install_reason: "" };

interface InstallDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (values: DeviceInstallationFormValues) => Promise<unknown>;
    loading: boolean;
}

export function InstallDialog({ isOpen, onClose, onConfirm, loading }: InstallDialogProps) {
    const form = useForm<DeviceInstallationFormValues>({ resolver: zodResolver(deviceInstallationSchema), mode: "onChange", defaultValues: EMPTY });

    const { data: devices } = useQuery({
        queryKey: ["devices-simple", "available"],
        queryFn: () => deviceService.getDevicesSimple(true),
        enabled: isOpen,
    });
    const { data: vehicles } = useQuery({
        queryKey: ["vehicles-simple", "available"],
        queryFn: () => getVehiclesSimple(true),
        enabled: isOpen,
    });

    const deviceOptions = useMemo(() => (devices ?? []).map((device) => ({ value: device.imei, label: device.imei })), [devices]);
    const vehicleOptions = useMemo(
        () =>
            (vehicles?.data ?? []).map((vehicle) => ({
                value: vehicle.id,
                label: vehicle.placa || "Sin placa",
                description: [vehicle.make_name, vehicle.model_name].filter(Boolean).join(" "),
            })),
        [vehicles],
    );

    useEffect(() => {
        if (!isOpen) form.reset(EMPTY);
    }, [isOpen, form]);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    });

    return (
        <FormDialog
            title="Nueva instalación"
            description="Instala un dispositivo en un vehículo."
            isOpen={isOpen}
            onClose={onClose}
            formId={FORM_ID}
            loading={loading}
            submitLabel="Instalar"
        >
            <Form {...form}>
                <form id={FORM_ID} onSubmit={submit} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="imei"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Dispositivo (IMEI)</FormLabel>
                                <SearchableSelect
                                    options={deviceOptions}
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder="Seleccionar dispositivo"
                                    searchPlaceholder="Buscar IMEI…"
                                    emptyText="No hay dispositivos libres."
                                    disabled={loading}
                                />
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="vehicle_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Vehículo</FormLabel>
                                <SearchableSelect
                                    options={vehicleOptions}
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder="Seleccionar vehículo"
                                    searchPlaceholder="Buscar placa, marca o modelo…"
                                    emptyText="No hay vehículos sin dispositivo."
                                    disabled={loading}
                                />
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="install_reason"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Motivo de la instalación</FormLabel>
                                <FormControl>
                                    <Textarea disabled={loading} maxLength={50} placeholder="Ej: Instalación inicial, reemplazo" {...field} />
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
