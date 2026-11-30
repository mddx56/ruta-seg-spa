import { format } from "date-fns";
import { es } from "date-fns/locale";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { DeviceInstallation, InstallationPerson } from "@/types/installations";

export const formatDateTime = (value?: string) => (value ? format(new Date(value), "dd MMM yyyy, HH:mm", { locale: es }) : "—");

const initialsOf = (name: string) =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

export const isActive = (installation: Pick<DeviceInstallation, "removed_at">) => !installation.removed_at;

export function DeviceCell({ installation }: { installation: DeviceInstallation }) {
    return (
        <div className="min-w-0">
            <p className="font-mono text-sm font-semibold">{installation.imei}</p>
            {installation.device?.model && <p className="text-xs text-muted-foreground">{installation.device.model}</p>}
        </div>
    );
}

export function VehicleCell({ installation }: { installation: DeviceInstallation }) {
    const description = [installation.vehicle_make, installation.vehicle_model].filter(Boolean).join(" ");
    return (
        <div className="min-w-0">
            <p className="font-bold tracking-wide">{installation.vehicle.placa || "Sin placa"}</p>
            <p className="truncate text-xs text-muted-foreground">
                {[description, installation.vehicle.color].filter(Boolean).join(" · ") || "—"}
            </p>
        </div>
    );
}

export function OwnerCell({ installation }: { installation: DeviceInstallation }) {
    const owner = installation.owner;
    if (!owner) return <span className="text-sm text-muted-foreground">Sin dueño</span>;

    return (
        <div className="flex min-w-0 items-center gap-2">
            <Avatar className="h-7 w-7">
                <AvatarImage src={owner.image_url} alt={owner.name} className="object-cover" />
                <AvatarFallback className="text-[10px]">{initialsOf(owner.name)}</AvatarFallback>
            </Avatar>
            <span className="truncate text-sm" title={owner.email}>{owner.name}</span>
        </div>
    );
}

export function InstalledCell({ installation }: { installation: DeviceInstallation }) {
    return (
        <div className="text-sm">
            <p className="whitespace-nowrap">{formatDateTime(installation.installed_at)}</p>
            {installation.created_by && <p className="text-xs text-muted-foreground">por {installation.created_by.nombre}</p>}
        </div>
    );
}

export function RemovedCell({ installation }: { installation: DeviceInstallation }) {
    if (!installation.removed_at) return <span className="text-sm text-muted-foreground">—</span>;
    return (
        <div className="text-sm">
            <p className="whitespace-nowrap">{formatDateTime(installation.removed_at)}</p>
            {installation.removal_reason && (
                <p className="max-w-[200px] truncate text-xs text-muted-foreground" title={installation.removal_reason}>
                    {installation.removal_reason}
                </p>
            )}
        </div>
    );
}

export function InstallationStatusBadge({ installation }: { installation: Pick<DeviceInstallation, "removed_at"> }) {
    return isActive(installation) ? (
        <Badge variant="outline" className="border-green-500/40 text-green-600 dark:text-green-400">Activa</Badge>
    ) : (
        <Badge variant="outline" className="text-muted-foreground">Retirada</Badge>
    );
}

export function PersonLine({ label, person }: { label: string; person?: InstallationPerson }) {
    if (!person) return null;
    return (
        <p className="text-xs text-muted-foreground">
            {label} <span className="font-medium text-foreground">{person.name}</span>
        </p>
    );
}
