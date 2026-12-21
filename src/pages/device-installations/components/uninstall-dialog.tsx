import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { getErrorMessage } from "@/lib/api-error";
import { deviceUninstallSchema, type DeviceUninstallFormValues } from "@/types/schemas";
import type { DeviceInstallation } from "@/types/installations";
import { UNINSTALL_REASONS } from "../lib/reasons";
import { ReasonField } from "./reason-field";

const FORM_ID = "uninstall-form";
const EMPTY: DeviceUninstallFormValues = { removal_reason: "" };

interface UninstallDialogProps {
    installation: DeviceInstallation | null;
    onClose: () => void;
    onConfirm: (values: DeviceUninstallFormValues) => Promise<unknown>;
    loading: boolean;
}

export function UninstallDialog({ installation, onClose, onConfirm, loading }: UninstallDialogProps) {
    const form = useForm<DeviceUninstallFormValues>({ resolver: zodResolver(deviceUninstallSchema), mode: "onChange", defaultValues: EMPTY });

    useEffect(() => {
        form.reset(EMPTY);
    }, [installation, form]);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    });

    return (
        <FormDialog
            title="Desinstalar dispositivo"
            description={installation ? `Se retirará el dispositivo ${installation.imei} del vehículo ${installation.vehicle.placa || "sin placa"}.` : ""}
            isOpen={!!installation}
            onClose={onClose}
            formId={FORM_ID}
            loading={loading}
            submitLabel="Desinstalar"
            destructive
        >
            <Form {...form}>
                <form id={FORM_ID} onSubmit={submit}>
                    <FormField
                        control={form.control}
                        name="removal_reason"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Motivo de la desinstalación</FormLabel>
                                <ReasonField
                                    value={field.value}
                                    onChange={field.onChange}
                                    options={UNINSTALL_REASONS}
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
