import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import { SearchableSelect } from "@/components/common/searchable-select";
import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { applyFieldError, getErrorMessage } from "@/lib/api-error";
import { deviceService } from "@/services/device-service";
import { getVehiclesSimple } from "@/services/vehicle-service";
import { deviceInstallationSchema, type DeviceInstallationFormValues } from "@/types/schemas";
import { INSTALL_REASONS } from "../lib/reasons";
import { ReasonField } from "./reason-field";

const FORM_ID = "install-form";
const EMPTY: DeviceInstallationFormValues = { imei: "", vehicle_id: "", install_reason: "" };
const SERVER_FIELDS = [
    { name: "imei", pattern: /^Ese dispositivo/ },
    { name: "vehicle_id", pattern: /^(Ese|No encontramos ese) veh[ií]culo/ },
] as const;

interface InstallDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (values: DeviceInstallationFormValues) => Promise<unknown>;
    loading: boolean;
    initialVehicleId?: string;
}

export function InstallDialog({ isOpen, onClose, onConfirm, loading, initialVehicleId }: InstallDialogProps) {
    const form = useForm<DeviceInstallationFormValues>({ resolver: zodResolver(deviceInstallationSchema), mode: "onChange", defaultValues: EMPTY });

    const { data: devices, isError: devicesFailed } = useQuery({
        queryKey: ["devices-simple", "available"],
        queryFn: () => deviceService.getDevicesSimple(true),
        enabled: isOpen,
    });
    const { data: vehicles, isError: vehiclesFailed } = useQuery({
        queryKey: ["vehicles-simple", "available"],
        queryFn: () => getVehiclesSimple(true),
        enabled: isOpen,
    });

    const deviceOptions = useMemo(
        () => (devices ?? []).map((device) => ({ value: device.imei, label: device.imei, description: device.model })),
        [devices],
    );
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

    useEffect(() => {
        if (!isOpen || !initialVehicleId || !vehicles) return;
        if (vehicles.data.some((vehicle) => vehicle.id === initialVehicleId)) {
            form.setValue("vehicle_id", initialVehicleId, { shouldValidate: true });
        } else {
            toast.error("Ese vehículo ya tiene un dispositivo instalado.");
        }
    }, [isOpen, initialVehicleId, vehicles, form]);

    const selectedImei = form.watch("imei");
    const selectedVehicleId = form.watch("vehicle_id");
    const selectedDevice = devices?.find((device) => device.imei === selectedImei);
    const selectedVehicle = vehicles?.data.find((vehicle) => vehicle.id === selectedVehicleId);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            if (!applyFieldError(form.setError, error, [...SERVER_FIELDS])) toast.error(getErrorMessage(error));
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
                                    emptyText={devicesFailed ? "No se pudieron cargar los dispositivos." : "No hay dispositivos libres."}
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
                                    emptyText={vehiclesFailed ? "No se pudieron cargar los vehículos." : "No hay vehículos sin dispositivo."}
                                    disabled={loading}
                                />
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {selectedDevice && selectedVehicle && (
                        <div className="rounded-md border bg-muted/40 p-3 text-sm" role="status">
                            Se instalará el dispositivo <span className="font-mono font-semibold">{selectedDevice.imei}</span>
                            {selectedDevice.model ? ` (${selectedDevice.model})` : ""} en el vehículo{" "}
                            <span className="font-semibold">{selectedVehicle.placa || "sin placa"}</span>
                            {[selectedVehicle.make_name, selectedVehicle.model_name].filter(Boolean).length > 0 &&
                                ` · ${[selectedVehicle.make_name, selectedVehicle.model_name].filter(Boolean).join(" ")}`}
                            .
                        </div>
                    )}
                    <FormField
                        control={form.control}
                        name="install_reason"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Motivo de la instalación</FormLabel>
                                <ReasonField
                                    value={field.value}
                                    onChange={field.onChange}
                                    options={INSTALL_REASONS}
                                    placeholder="Seleccionar motivo"
                                    disabled={loading}
                                />
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </form>
            </Form>
        </FormDialog>
    );
}
