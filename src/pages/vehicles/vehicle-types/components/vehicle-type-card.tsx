import { Pencil, Trash2 } from "lucide-react";

import { RowMenu, type RowMenuItem } from "@/components/data-view/row-menu";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { TypeVehicle } from "@/types/schemas";

export interface VehicleTypeActions {
    onEdit: (vehicleType: TypeVehicle) => void;
    onDelete: (vehicleType: TypeVehicle) => void;
}

export function vehicleTypeMenuItems(vehicleType: TypeVehicle, actions: VehicleTypeActions): RowMenuItem[] {
    return [
        { label: "Editar", icon: Pencil, onSelect: () => actions.onEdit(vehicleType) },
        { label: "Eliminar", icon: Trash2, onSelect: () => actions.onDelete(vehicleType), destructive: true, separated: true },
    ];
}

export function VehicleTypeCard({ vehicleType, actions }: { vehicleType: TypeVehicle; actions: VehicleTypeActions }) {
    return (
        <Card className="flex items-center justify-between gap-2 p-3">
            <p className="min-w-0 truncate font-semibold uppercase" title={vehicleType.name}>{vehicleType.name}</p>
            <RowMenu items={vehicleTypeMenuItems(vehicleType, actions)} compact />
        </Card>
    );
}

export function VehicleTypeCardSkeleton() {
    return (
        <Card className="p-3">
            <Skeleton className="h-5 w-32" />
        </Card>
    );
}
