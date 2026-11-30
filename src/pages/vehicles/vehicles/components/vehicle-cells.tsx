import { Car } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/device-category";
import { cn } from "@/lib/utils";
import type { CategorizedDevice } from "@/types/categorized-device";
import type { Vehicle } from "@/types/vehicles";

export const initialsOf = (name: string) =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

export function vehicleTitle(vehicle: Vehicle) {
    return [vehicle.model?.make?.name, vehicle.model?.name].filter(Boolean).join(" ") || "Sin modelo";
}

export function VehicleThumb({ vehicle, className }: { vehicle: Vehicle; className?: string }) {
    return (
        <div className={cn("flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted", className)}>
            {vehicle.photo_url ? (
                <img src={vehicle.photo_url} alt="" className="h-full w-full object-cover" loading="lazy" />
            ) : (
                <Car className="h-5 w-5 text-muted-foreground" />
            )}
        </div>
    );
}

export function VehicleIdentity({ vehicle }: { vehicle: Vehicle }) {
    return (
        <div className="flex items-center gap-3">
            <VehicleThumb vehicle={vehicle} />
            <div className="min-w-0">
                <p className="truncate text-base font-bold tracking-wide">{vehicle.placa || "Sin placa"}</p>
                <p className="truncate text-sm text-muted-foreground">
                    {vehicleTitle(vehicle)}
                    {vehicle.year ? ` · ${vehicle.year}` : ""}
                </p>
            </div>
        </div>
    );
}

export function OwnerCell({ vehicle, compact }: { vehicle: Vehicle; compact?: boolean }) {
    const user = vehicle.user;
    if (!user) return <span className="text-sm text-muted-foreground">Sin usuario</span>;

    if (compact) {
        return (
            <div className="flex items-center gap-1.5">
                <Avatar className="h-5 w-5">
                    <AvatarImage src={user.image_url} alt={user.name} />
                    <AvatarFallback className="text-[9px]">{initialsOf(user.name)}</AvatarFallback>
                </Avatar>
                <p className="truncate text-xs text-muted-foreground">{user.name}</p>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
                <AvatarImage src={user.image_url} alt={user.name} />
                <AvatarFallback className="text-xs">{initialsOf(user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
        </div>
    );
}

export function ColorCell({ color, hexByName, className }: { color?: string; hexByName: Map<string, string | undefined>; className?: string }) {
    if (!color) return <span className={cn("text-sm text-muted-foreground", className)}>—</span>;
    return (
        <div className={cn("flex items-center gap-2 text-sm", className)}>
            <span className="h-4 w-4 rounded-full border" style={{ backgroundColor: hexByName.get(color) || "#e5e7eb" }} />
            {color}
        </div>
    );
}

export function GpsStatus({ vehicle, live, className }: { vehicle: Vehicle; live?: CategorizedDevice; className?: string }) {
    if (!vehicle.active_installation) {
        return <span className={cn("text-sm text-muted-foreground", className)}>Sin GPS</span>;
    }
    if (!live) {
        return (
            <div className={cn("flex items-center gap-2 text-sm", className)}>
                <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
                GPS instalado
            </div>
        );
    }
    return (
        <div className={cn("flex items-center gap-2 text-sm", className)}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[live.category] }} />
            {CATEGORY_LABELS[live.category]}
        </div>
    );
}
