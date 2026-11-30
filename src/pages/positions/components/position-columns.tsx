import type { ColumnDef } from "@tanstack/react-table";
import { Battery, BatteryLow, Satellite, Zap, ZapOff } from "lucide-react";

import { SortableHeader } from "@/components/data-view/sortable-header";
import { cn } from "@/lib/utils";
import type { NumberedPosition } from "@/types/positions";
import { LOW_BATTERY, batteryTone, formatTime } from "../lib/format";

export function IgnitionBadge({ on }: { on: boolean }) {
    const Icon = on ? Zap : ZapOff;
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                on ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground",
            )}
        >
            <Icon className="h-3 w-3" />
            {on ? "ON" : "OFF"}
        </span>
    );
}

export function BatteryValue({ percent }: { percent: number }) {
    const Icon = percent < LOW_BATTERY ? BatteryLow : Battery;
    return (
        <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums", batteryTone(percent))}>
            <Icon className="h-3.5 w-3.5" />
            {percent}%
        </span>
    );
}

export function SpeedValue({ speed }: { speed: number }) {
    return (
        <span className={cn("font-semibold tabular-nums", speed > 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
            {speed} <span className="text-xs font-normal text-muted-foreground">km/h</span>
        </span>
    );
}

export const positionColumns: ColumnDef<NumberedPosition>[] = [
    {
        accessorKey: "order",
        header: ({ column }) => <SortableHeader column={column} title="#" />,
        cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.order}</span>,
    },
    {
        accessorKey: "device_time",
        header: ({ column }) => <SortableHeader column={column} title="Hora dispositivo" />,
        cell: ({ row }) => <span className="font-mono text-xs tabular-nums">{formatTime(row.original.device_time)}</span>,
    },
    {
        accessorKey: "server_time",
        header: ({ column }) => <SortableHeader column={column} title="Hora servidor" />,
        cell: ({ row }) => <span className="font-mono text-xs tabular-nums text-muted-foreground">{formatTime(row.original.server_time)}</span>,
    },
    {
        accessorKey: "speed",
        header: ({ column }) => <SortableHeader column={column} title="Velocidad" />,
        cell: ({ row }) => <SpeedValue speed={row.original.speed} />,
    },
    {
        accessorKey: "battery",
        header: ({ column }) => <SortableHeader column={column} title="Batería" />,
        cell: ({ row }) => <BatteryValue percent={row.original.battery} />,
    },
    {
        accessorKey: "ignition",
        header: ({ column }) => <SortableHeader column={column} title="Ignición" />,
        cell: ({ row }) => <IgnitionBadge on={row.original.ignition} />,
    },
    {
        accessorKey: "satellites",
        header: ({ column }) => <SortableHeader column={column} title="Satélites" />,
        cell: ({ row }) => (
            <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-violet-600 dark:text-violet-400">
                <Satellite className="h-3.5 w-3.5" />
                {row.original.satellites}
            </span>
        ),
    },
    {
        id: "coordinates",
        header: "Coordenadas",
        enableSorting: false,
        cell: ({ row }) => (
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {row.original.latitude.toFixed(6)}, {row.original.longitude.toFixed(6)}
            </span>
        ),
    },
];
