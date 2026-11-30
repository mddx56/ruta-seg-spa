import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { useMemo, type ReactNode } from "react";

import { DataPagination } from "@/components/data-view/data-pagination";
import { DataView } from "@/components/data-view/data-view";
import { serverPaginationOptions, type ServerPagination } from "@/components/data-view/use-server-pagination";
import type { ViewMode } from "@/components/data-view/use-view-mode";
import { cn } from "@/lib/utils";
import type { DeviceInstallation } from "@/types/installations";
import { RowActions, type InstallationActions } from "./installation-actions";
import { InstallationCard, InstallationCardSkeleton } from "./installation-card";
import { DeviceCell, InstallationStatusBadge, InstalledCell, OwnerCell, RemovedCell, VehicleCell } from "./installation-cells";

const NO_INSTALLATIONS: DeviceInstallation[] = [];

interface InstallationCollectionProps {
    installations?: DeviceInstallation[];
    mode: ViewMode;
    isLoading: boolean;
    isFetching: boolean;
    actions: InstallationActions;
    empty: ReactNode;
    pagination: ServerPagination;
}

export function InstallationCollection({ installations = NO_INSTALLATIONS, mode, isLoading, isFetching, actions, empty, pagination }: InstallationCollectionProps) {
    const columns = useMemo<ColumnDef<DeviceInstallation>[]>(
        () => [
            { id: "vehicle", header: "Vehículo", cell: ({ row }) => <VehicleCell installation={row.original} />, meta: { className: "min-w-[160px]" } },
            { id: "device", header: "Dispositivo", cell: ({ row }) => <DeviceCell installation={row.original} /> },
            { id: "owner", header: "Dueño", cell: ({ row }) => <OwnerCell installation={row.original} />, meta: { className: "max-w-[200px]" } },
            { id: "installed", header: "Instalado", cell: ({ row }) => <InstalledCell installation={row.original} /> },
            { id: "removed", header: "Retirado", cell: ({ row }) => <RemovedCell installation={row.original} /> },
            { id: "status", header: "Estado", cell: ({ row }) => <InstallationStatusBadge installation={row.original} /> },
            {
                id: "actions",
                header: () => null,
                cell: ({ row }) => <RowActions installation={row.original} actions={actions} />,
                meta: { className: "w-[100px]" },
            },
        ],
        [actions],
    );

    const table = useReactTable({
        data: installations,
        columns,
        getRowId: (installation) => installation.installation_id,
        getCoreRowModel: getCoreRowModel(),
        ...serverPaginationOptions(pagination),
    });

    return (
        <div className={cn("flex min-h-[360px] flex-1 flex-col gap-4 transition-opacity", isFetching && !isLoading && "opacity-70")}>
            <DataView
                fill
                table={table}
                mode={mode}
                isLoading={isLoading}
                onRowClick={actions.onHistory}
                empty={empty}
                cardSkeleton={<InstallationCardSkeleton />}
                renderCard={(installation) => <InstallationCard installation={installation} actions={actions} />}
            />
            {installations.length > 0 && <DataPagination table={table} total={pagination.data?.total ?? 0} pageSizes={pagination.sizes} />}
        </div>
    );
}
