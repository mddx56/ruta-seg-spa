import { Car } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { CategorizedDevice } from "@/types/categorized-device";
import type { Vehicle } from "@/types/vehicles";
import { ColorCell, GpsStatus, OwnerCell, vehicleTitle } from "./vehicle-cells";
import { VehicleRowMenu, type VehicleActionHandlers } from "./vehicle-actions";

interface VehicleCardProps {
    vehicle: Vehicle;
    live?: CategorizedDevice;
    hexByName: Map<string, string | undefined>;
    showOwner: boolean;
    actions: VehicleActionHandlers;
    onOpen?: (vehicle: Vehicle) => void;
}

export function VehicleCard({ vehicle, live, hexByName, showOwner, actions, onOpen }: VehicleCardProps) {
    return (
        <Card
            className={onOpen ? "cursor-pointer overflow-hidden transition-shadow hover:shadow-md" : "overflow-hidden"}
            onClick={() => onOpen?.(vehicle)}
        >
            <div className="relative aspect-[4/3] bg-muted">
                {vehicle.photo_url ? (
                    <img src={vehicle.photo_url} alt={vehicle.placa || "Vehículo"} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                        <Car className="h-8 w-8" />
                    </div>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 shadow-sm">
                    <GpsStatus vehicle={vehicle} live={live} className="text-xs" />
                </span>
                <div className="absolute right-1.5 top-1.5 rounded-full bg-background/90 shadow-sm">
                    <VehicleRowMenu vehicle={vehicle} actions={actions} compact />
                </div>
            </div>
            <div className="space-y-1.5 p-3">
                <div>
                    <p className="truncate font-bold tracking-wide">{vehicle.placa || "Sin placa"}</p>
                    <p className="truncate text-xs text-muted-foreground">
                        {vehicleTitle(vehicle)}
                        {vehicle.year ? ` · ${vehicle.year}` : ""}
                    </p>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <ColorCell color={vehicle.color} hexByName={hexByName} className="text-xs" />
                </div>
                {showOwner && <OwnerCell vehicle={vehicle} compact />}
            </div>
        </Card>
    );
}

export function VehicleCardSkeleton() {
    return (
        <Card className="overflow-hidden">
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-2 p-3">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-28" />
            </div>
        </Card>
    );
}
