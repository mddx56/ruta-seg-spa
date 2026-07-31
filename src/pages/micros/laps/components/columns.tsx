import { ColumnDef } from "@tanstack/react-table";
import { Lap, LapStatus } from "@/types/micro";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const statusVariant: Record<LapStatus, { label: string; className: string }> = {
    IN_PROGRESS: { label: "En Progreso", className: "bg-blue-600 hover:bg-blue-700" },
    ON_TIME: { label: "A Tiempo", className: "bg-green-600 hover:bg-green-700" },
    LATE: { label: "Tardía", className: "bg-amber-600 hover:bg-amber-700" },
    TOO_FAST: { label: "Muy Rápida", className: "bg-red-600 hover:bg-red-700" },
};

export const columns = (
    vehicleLabelById: Record<string, string>,
    routeNameById: Record<string, string>
): ColumnDef<Lap>[] => [
        {
            accessorKey: "vehicle_id",
            header: "Micro",
            cell: ({ row }) => (
                <span className="font-medium">
                    {vehicleLabelById[row.original.vehicle_id] || row.original.vehicle_id}
                </span>
            ),
        },
        {
            accessorKey: "route_id",
            header: "Ruta",
            cell: ({ row }) => <span>{routeNameById[row.original.route_id] || row.original.route_id}</span>,
        },
        {
            accessorKey: "lap_number",
            header: "Vuelta #",
            cell: ({ row }) => <span className="font-mono">{row.original.lap_number}</span>,
        },
        {
            accessorKey: "started_at",
            header: "Inicio",
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {format(new Date(row.original.started_at), "dd MMM yyyy HH:mm", { locale: es })}
                </span>
            ),
        },
        {
            accessorKey: "duration_seconds",
            header: "Duración",
            cell: ({ row }) => {
                const s = row.original.duration_seconds;
                if (s === undefined) return <span className="text-muted-foreground">-</span>;
                return <span>{Math.floor(s / 60)}m {s % 60}s (máx {Math.floor(row.original.allowed_duration_seconds / 60)}m)</span>;
            },
        },
        {
            accessorKey: "lap_status",
            header: "Estado",
            cell: ({ row }) => {
                const s = statusVariant[row.original.lap_status];
                return <Badge className={s.className}>{s.label}</Badge>;
            },
        },
        {
            id: "charge",
            header: "Cobro",
            cell: ({ row }) => {
                const charge = row.original.charge;
                if (!charge) return <span className="text-muted-foreground">-</span>;
                return (
                    <div className="flex items-center gap-2">
                        <span>Bs. {charge.amount.toFixed(2)}</span>
                        <Badge variant={charge.charge_status === "PAID" ? "default" : "secondary"}>
                            {charge.charge_status === "PAID" ? "Pagado" : "Pendiente"}
                        </Badge>
                    </div>
                );
            },
        },
    ];
