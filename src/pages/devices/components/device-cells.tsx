import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Barcode } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Device } from "@/types/schemas";

export const ABSENT = <span className="text-muted-foreground">—</span>;

export function ImeiCell({ device }: { device: Device }) {
    return <span className="font-mono text-sm font-semibold">{device.imei}</span>;
}

export function SimCodeCell({ device }: { device: Device }) {
    if (!device.cod_sim) return ABSENT;
    return (
        <span className="flex items-center gap-1.5">
            <Barcode className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
            <span className="font-mono text-xs tracking-wider">{device.cod_sim}</span>
        </span>
    );
}

export function DeviceStatusBadge({ device }: { device: Device }) {
    return device.status ? (
        <Badge variant="outline" className="border-green-500/40 text-green-600 dark:text-green-400">Activo</Badge>
    ) : (
        <Badge variant="outline" className="border-destructive/50 text-destructive">Inactivo</Badge>
    );
}

export const registeredAt = (device: Device) => format(new Date(device.created_at), "dd MMM yyyy", { locale: es });
