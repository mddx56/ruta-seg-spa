import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { deviceInstallationService } from "@/services/device-installation-service";
import type { DeviceInstallationFormValues, DeviceUninstallFormValues } from "@/types/schemas";

/** Al instalar o desinstalar cambian la lista, el historial y los dispositivos y vehículos libres. */
const AFFECTED_QUERIES = [["device-installations"], ["vehicles-simple"], ["devices-simple"], ["vehicles"]] as const;

export function useInstallationActions() {
    const queryClient = useQueryClient();
    const refresh = () => Promise.all(AFFECTED_QUERIES.map((queryKey) => queryClient.invalidateQueries({ queryKey }, { throwOnError: true })));

    const notifyDone = async (message: string) => {
        try {
            await refresh();
            toast.success(message);
        } catch {
            toast.error(`${message} No pudimos actualizar la lista: recarga la página.`);
        }
    };

    // Sin onError: el formulario decide si marca un campo o muestra el aviso.
    const install = useMutation({
        mutationFn: (values: DeviceInstallationFormValues) => deviceInstallationService.createInstallation(values),
        onSuccess: () => notifyDone("Instalación registrada."),
    });

    const uninstall = useMutation({
        mutationFn: ({ id, values }: { id: string; values: DeviceUninstallFormValues }) =>
            deviceInstallationService.uninstallDevice(id, values),
        onSuccess: () => notifyDone("Dispositivo desinstalado."),
    });

    return { install, uninstall };
}
