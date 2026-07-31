import { ColumnDef } from "@tanstack/react-table";
import { RouteFare } from "@/types/micro";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Trash } from "lucide-react";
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

export const columns = (
    routeNameById: Record<string, string>,
    onEdit: (fare: RouteFare) => void,
    onDelete: (fare: RouteFare) => void
): ColumnDef<RouteFare>[] => [
        {
            accessorKey: "route_id",
            header: "Ruta",
            cell: ({ row }) => (
                <span className="font-medium">
                    {routeNameById[row.original.route_id] || row.original.route_id}
                </span>
            ),
        },
        {
            accessorKey: "amount_per_lap",
            header: "Monto por Vuelta",
            cell: ({ row }) => <span>Bs. {row.original.amount_per_lap.toFixed(2)}</span>,
        },
        {
            accessorKey: "effective_from",
            header: "Vigente Desde",
            cell: ({ row }) =>
                row.original.effective_from ? (
                    <span>{format(new Date(row.original.effective_from), "dd MMM yyyy", { locale: es })}</span>
                ) : (
                    <span className="text-muted-foreground">Inmediata</span>
                ),
        },
        {
            accessorKey: "status",
            header: "Estado",
            cell: ({ row }) => (
                <Badge variant={row.original.status ? "default" : "secondary"}>
                    {row.original.status ? "Activa" : "Inactiva"}
                </Badge>
            ),
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const fare = row.original;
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
                            <DropdownMenuItem onClick={() => onEdit(fare)}>
                                <Pencil className="mr-2 h-4 w-4" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onDelete(fare)} className="text-red-600">
                                <Trash className="mr-2 h-4 w-4" /> Desactivar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];
