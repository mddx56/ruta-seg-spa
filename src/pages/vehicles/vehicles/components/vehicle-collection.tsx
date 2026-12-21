import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import type { ReactNode } from "react";

import { DataPagination } from "@/components/data-view/data-pagination";
import { DataView } from "@/components/data-view/data-view";
import { usePersistedColumnVisibility } from "@/components/data-view/use-remembered-table";
import { serverTableOptions, type ServerPagination } from "@/components/data-view/use-server-pagination";
import type { ViewMode } from "@/components/data-view/use-view-mode";
import { cn } from "@/lib/utils";
import type { CategorizedDevice } from "@/types/categorized-device";
import type { Vehicle } from "@/types/vehicles";
import type { VehicleActionHandlers } from "./vehicle-actions";
import { VehicleCard, VehicleCardSkeleton } from "./vehicle-card";
import { liveOf, useVehicleColumns } from "./vehicle-columns";

const NO_VEHICLES: Vehicle[] = [];
const NO_LIVE = new Map<string, CategorizedDevice>();

interface VehicleCollectionProps {
    vehicles?: Vehicle[] | null;
    mode: ViewMode;
    isLoading: boolean;
    isFetching?: boolean;
    hexByName: Map<string, string | undefined>;
    live?: Map<string, CategorizedDevice>;
    showOwner: boolean;
    actions: VehicleActionHandlers;
    onOpen?: (vehicle: Vehicle) => void;
    empty: ReactNode;
    pagination: ServerPagination;
}

export function VehicleCollection({
    vehicles: vehiclesProp,
    mode,
    isLoading,
    isFetching,
    hexByName,
    live = NO_LIVE,
    showOwner,
    actions,
    onOpen,
    empty,
    pagination,
}: VehicleCollectionProps) {
    const vehicles = vehiclesProp ?? NO_VEHICLES;
    const columns = useVehicleColumns({ showOwner, hexByName, live, actions });
    const visibility = usePersistedColumnVisibility("vehicles");

    const table = useReactTable({
        data: vehicles,
        columns,
        getRowId: (vehicle) => vehicle.id,
        getCoreRowModel: getCoreRowModel(),
        ...serverTableOptions(pagination, undefined, visibility),
    });

    return (
        <div className={cn("flex min-h-[360px] flex-1 flex-col gap-3 transition-opacity", isFetching && !isLoading && "opacity-70")}>
            <DataView
                fill
                table={table}
                mode={mode}
                isLoading={isLoading}
                onRowClick={onOpen}
                empty={empty}
                cardSkeleton={<VehicleCardSkeleton />}
                renderCard={(vehicle) => (
                    <VehicleCard
                        vehicle={vehicle}
                        live={liveOf(live, vehicle)}
                        hexByName={hexByName}
                        showOwner={showOwner}
                        actions={actions}
                        onOpen={onOpen}
                    />
                )}
            />
            {vehicles.length > 0 && <DataPagination table={table} total={pagination.data?.total ?? 0} pageSizes={pagination.sizes} />}
        </div>
    );
}
