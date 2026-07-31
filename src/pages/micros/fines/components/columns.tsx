import { ColumnDef } from "@tanstack/react-table";
import { Fine, FineStatus } from "@/types/micro";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Ban } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const statusVariant: Record<FineStatus, { label: string; className: string }> = {
    PENDING: { label: "Pendiente", className: "bg-amber-600 hover:bg-amber-700" },
    PAID: { label: "Pagada", className: "bg-green-600 hover:bg-green-700" },
    VOIDED: { label: "Anulada", className: "bg-muted text-muted-foreground" },
    APPEALED: { label: "Apelada", className: "bg-blue-600 hover:bg-blue-700" },
};

export const columns = (
    vehicleLabelById: Record<string, string>,
    onVoid: (fine: Fine) => void
): ColumnDef<Fine>[] => [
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
            accessorKey: "fine_type",
            header: "Tipo de Infracción",
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span className="font-medium">{row.original.fine_type.name}</span>
                    <span className="text-xs text-muted-foreground">{row.original.notes}</span>
                </div>
            ),
        },
        {
            accessorKey: "amount",
            header: "Monto",
            cell: ({ row }) => <span>Bs. {row.original.amount.toFixed(2)}</span>,
        },
        {
            accessorKey: "occurred_at",
            header: "Fecha",
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {format(new Date(row.original.occurred_at), "dd MMM yyyy HH:mm", { locale: es })}
                </span>
            ),
        },
        {
            accessorKey: "fine_status",
            header: "Estado",
            cell: ({ row }) => {
                const s = statusVariant[row.original.fine_status];
                return <Badge className={s.className}>{s.label}</Badge>;
            },
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const fine = row.original;
                const canVoid = fine.fine_status === "PENDING" || fine.fine_status === "APPEALED";
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                disabled={!canVoid}
                                onClick={() => onVoid(fine)}
                                className="text-red-600"
                            >
                                <Ban className="mr-2 h-4 w-4" /> Anular
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];
