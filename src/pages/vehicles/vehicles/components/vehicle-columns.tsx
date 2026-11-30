import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

import { ColumnVisibility } from "@/components/data-view/column-visibility";
import type { CategorizedDevice } from "@/types/categorized-device";
import type { Vehicle } from "@/types/vehicles";
import { VehicleRowMenu, type VehicleActionHandlers } from "./vehicle-actions";
import { ColorCell, GpsStatus, OwnerCell, VehicleIdentity } from "./vehicle-cells";

const NO_LIVE = new Map<string, CategorizedDevice>();

export const liveOf = (live: Map<string, CategorizedDevice>, vehicle: Vehicle) => live.get(vehicle.active_installation?.device_imei ?? "");

interface VehicleColumnsOptions {
    showOwner: boolean;
    hexByName: Map<string, string | undefined>;
    live?: Map<string, CategorizedDevice>;
    actions: VehicleActionHandlers;
}

export function useVehicleColumns({ showOwner, hexByName, live = NO_LIVE, actions }: VehicleColumnsOptions) {
    return useMemo<ColumnDef<Vehicle>[]>(
        () => [
            { id: "vehicle", header: "Vehículo", cell: ({ row }) => <VehicleIdentity vehicle={row.original} />, enableHiding: false, meta: { className: "min-w-[220px]" } },
            ...(showOwner
                ? [{ id: "owner", header: "Dueño", cell: ({ row }) => <OwnerCell vehicle={row.original} />, meta: { label: "Dueño" } } as ColumnDef<Vehicle>]
                : []),
            { id: "color", header: "Color", cell: ({ row }) => <ColorCell color={row.original.color} hexByName={hexByName} />, meta: { label: "Color" } },
            { id: "gps", header: "GPS", cell: ({ row }) => <GpsStatus vehicle={row.original} live={liveOf(live, row.original)} />, meta: { label: "GPS" } },
            {
                id: "actions",
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <VehicleRowMenu vehicle={row.original} actions={actions} />,
                enableHiding: false,
                meta: { className: "w-[70px]" },
            },
        ],
        [showOwner, hexByName, live, actions],
    );
}
