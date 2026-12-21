import { ArrowRightLeft, Copy, Eye, Pencil, Power, QrCode, ShieldCheck } from "lucide-react";
import { toast } from "react-hot-toast";

import { RowMenu } from "@/components/data-view/row-menu";
import type { Device } from "@/types/schemas";

export interface DeviceActions {
    onView: (device: Device) => void;
    onEdit: (device: Device) => void;
    onShowQr: (device: Device) => void;
    onToggleStatus: (device: Device) => void;
    onTransfer?: (device: Device) => void;
}

const copyImei = async (device: Device) => {
    try {
        await navigator.clipboard.writeText(device.imei);
        toast.success("IMEI copiado.");
    } catch {
        toast.error("No pudimos copiar al portapapeles.");
    }
};

export function DeviceRowMenu({ device, actions, compact }: { device: Device; actions: DeviceActions; compact?: boolean }) {
    return (
        <RowMenu
            compact={compact}
            items={[
                { label: "Ver detalle", icon: Eye, onSelect: () => actions.onView(device) },
                { label: "Editar", icon: Pencil, onSelect: () => actions.onEdit(device) },
                { label: "Copiar IMEI", icon: Copy, onSelect: () => copyImei(device) },
                { label: "Código QR (IMEI)", icon: QrCode, onSelect: () => actions.onShowQr(device) },
                ...(actions.onTransfer
                    ? [{ label: "Transferir a otra empresa", icon: ArrowRightLeft, onSelect: () => actions.onTransfer?.(device) }]
                    : []),
                device.status
                    ? { label: "Deshabilitar", icon: Power, onSelect: () => actions.onToggleStatus(device), separated: true, destructive: true }
                    : { label: "Habilitar", icon: ShieldCheck, onSelect: () => actions.onToggleStatus(device), separated: true },
            ]}
        />
    );
}
