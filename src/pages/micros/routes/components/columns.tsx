import { ColumnDef } from "@tanstack/react-table";
import { Route } from "@/types/micro";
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
    onEdit: (route: Route) => void,
    onDelete: (route: Route) => void
): ColumnDef<Route>[] => [
        {
            accessorKey: "name",
            header: "Ruta",
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    <span
                        className="h-3 w-3 rounded-full border"
                        style={{ backgroundColor: row.original.map_color || "#2563eb" }}
                    />
                    <div className="flex flex-col">
                        <span className="font-medium">{row.original.name}</span>
                        {row.original.description && (
                            <span className="text-xs text-muted-foreground truncate max-w-[220px]">
                                {row.original.description}
                            </span>
                        )}
                    </div>
                </div>
            ),
        },
        {
            id: "stops",
            header: "Paradas",
            cell: ({ row }) => <span>{row.original.stops?.length ?? 0}</span>,
        },
        {
            id: "rules",
            header: "Reglas",
            cell: ({ row }) => (
                <div className="flex flex-col text-xs text-muted-foreground">
                    <span>Vuelta: {row.original.allowed_lap_duration_seconds ?? "-"}s</span>
                    <span>Vel. máx: {row.original.max_speed_kmh ?? "-"} km/h</span>
                    <span>Parada máx: {row.original.max_stop_duration_seconds ?? "-"}s</span>
                </div>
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
                const route = row.original;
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
                            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(route.id)}>
                                Copiar ID
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onEdit(route)}>
                                <Pencil className="mr-2 h-4 w-4" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDelete(route)} className="text-red-600">
                                <Trash className="mr-2 h-4 w-4" /> Desactivar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];
