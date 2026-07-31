import { ColumnDef } from "@tanstack/react-table";
import { Geofence } from "@/types/micro";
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

export const columns = (
    onEdit: (geofence: Geofence) => void,
    onDelete: (geofence: Geofence) => void
): ColumnDef<Geofence>[] => [
        {
            accessorKey: "name",
            header: "Nombre",
            cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
        },
        {
            accessorKey: "type",
            header: "Tipo",
            cell: ({ row }) => (
                <Badge variant="outline">
                    {row.original.type === "CIRCLE" ? "Círculo" : "Polígono"}
                </Badge>
            ),
        },
        {
            id: "points",
            header: "Puntos",
            cell: ({ row }) => <span>{row.original.points?.length ?? 0} punto(s)</span>,
        },
        {
            accessorKey: "status",
            header: "Estado",
            cell: ({ row }) => (
                <Badge variant={row.original.status ? "default" : "secondary"}>
                    {row.original.status ? "Activo" : "Inactivo"}
                </Badge>
            ),
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const geofence = row.original;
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
                            <DropdownMenuItem onClick={() => onEdit(geofence)}>
                                <Pencil className="mr-2 h-4 w-4" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onDelete(geofence)} className="text-red-600">
                                <Trash className="mr-2 h-4 w-4" /> Desactivar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];
