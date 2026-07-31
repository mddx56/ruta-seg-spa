import { ColumnDef } from "@tanstack/react-table";
import { VehicleRoute } from "@/types/micro";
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
    vehicleLabelById: Record<string, string>,
    routeNameById: Record<string, string>,
    onEdit: (assignment: VehicleRoute) => void,
    onDelete: (assignment: VehicleRoute) => void
): ColumnDef<VehicleRoute>[] => [
        {
            accessorKey: "pin_number",
            header: "Pin",
            cell: ({ row }) => (
                <Badge variant="outline" className="font-mono text-base">
                    #{row.original.pin_number}
                </Badge>
            ),
        },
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
            accessorKey: "assigned_at",
            header: "Asignado Desde",
            cell: ({ row }) =>
                row.original.assigned_at ? (
                    <span className="text-sm text-muted-foreground">
                        {format(new Date(row.original.assigned_at), "dd MMM yyyy", { locale: es })}
                    </span>
                ) : (
                    "-"
                ),
        },
        {
            accessorKey: "active",
            header: "Estado",
            cell: ({ row }) => (
                <Badge variant={row.original.active ? "default" : "secondary"}>
                    {row.original.active ? "Activa" : "Inactiva"}
                </Badge>
            ),
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const assignment = row.original;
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
                            <DropdownMenuItem onClick={() => onEdit(assignment)}>
                                <Pencil className="mr-2 h-4 w-4" /> Reasignar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onDelete(assignment)} className="text-red-600">
                                <Trash className="mr-2 h-4 w-4" /> Desactivar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];
