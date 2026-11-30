import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { useMemo, type ReactNode } from "react";

import { ColumnVisibility } from "@/components/data-view/column-visibility";
import { DataPagination } from "@/components/data-view/data-pagination";
import { DataView } from "@/components/data-view/data-view";
import { SortableHeader } from "@/components/data-view/sortable-header";
import { usePersistedColumnVisibility } from "@/components/data-view/use-remembered-table";
import { serverTableOptions, type ServerPagination, type ServerSort } from "@/components/data-view/use-server-pagination";
import type { ViewMode } from "@/components/data-view/use-view-mode";
import { cn } from "@/lib/utils";
import type { Device } from "@/types/schemas";
import { DeviceRowMenu, type DeviceActions } from "./device-actions";
import { DeviceCard, DeviceCardSkeleton } from "./device-card";
import { ABSENT, DeviceStatusBadge, ImeiCell, SimCodeCell, registeredAt } from "./device-cells";

const NO_DEVICES: Device[] = [];

interface DeviceCollectionProps {
    devices?: Device[];
    mode: ViewMode;
    isLoading: boolean;
    isFetching: boolean;
    actions: DeviceActions;
    empty: ReactNode;
    pagination: ServerPagination;
    sort: ServerSort;
}

export function DeviceCollection({ devices = NO_DEVICES, mode, isLoading, isFetching, actions, empty, pagination, sort }: DeviceCollectionProps) {
    const columns = useMemo<ColumnDef<Device>[]>(
        () => [
            {
                accessorKey: "imei",
                header: ({ column }) => <SortableHeader column={column} title="IMEI" />,
                cell: ({ row }) => <ImeiCell device={row.original} />,
                enableHiding: false,
            },
            { id: "cod_sim", header: "Código SIM", cell: ({ row }) => <SimCodeCell device={row.original} />, enableSorting: false, meta: { label: "Código SIM" } },
            {
                accessorKey: "sim_provider",
                header: ({ column }) => <SortableHeader column={column} title="Proveedor" />,
                cell: ({ row }) => row.original.sim_provider || ABSENT,
                meta: { label: "Proveedor" },
            },
            { id: "sim_phone_number", header: "Número SIM", cell: ({ row }) => row.original.sim_phone_number || ABSENT, enableSorting: false, meta: { label: "Número SIM" } },
            { id: "status", header: "Estado", cell: ({ row }) => <DeviceStatusBadge device={row.original} />, enableSorting: false, meta: { label: "Estado" } },
            { id: "created_at", header: "Registro", cell: ({ row }) => <span className="whitespace-nowrap text-sm">{registeredAt(row.original)}</span>, enableSorting: false, meta: { label: "Registro" } },
            {
                id: "actions",
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <DeviceRowMenu device={row.original} actions={actions} />,
                enableSorting: false,
                enableHiding: false,
                meta: { className: "w-[70px]" },
            },
        ],
        [actions],
    );

    const visibility = usePersistedColumnVisibility("devices");

    const table = useReactTable({
        data: devices,
        columns,
        getRowId: (device) => device.imei,
        getCoreRowModel: getCoreRowModel(),
        ...serverTableOptions(pagination, sort, visibility),
    });

    return (
        <div className={cn("flex min-h-[360px] flex-1 flex-col gap-3 transition-opacity", isFetching && !isLoading && "opacity-70")}>
            <DataView
                fill
                table={table}
                mode={mode}
                isLoading={isLoading}
                onRowClick={actions.onView}
                empty={empty}
                cardSkeleton={<DeviceCardSkeleton />}
                renderCard={(device) => <DeviceCard device={device} actions={actions} />}
            />
            {devices.length > 0 && <DataPagination table={table} total={pagination.data?.total ?? 0} pageSizes={pagination.sizes} />}
        </div>
    );
}
