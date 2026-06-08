import { ColumnDef } from "@tanstack/react-table";
import { Vehicle } from "@/types/vehicles";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
    ArrowUpDown,
    MoreHorizontal,
    Pencil,
    Trash,
    User,
    Calendar,
    QrCode,
} from "lucide-react";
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
    onEdit: (vehicle: Vehicle) => void,
    onDelete: (vehicle: Vehicle) => void,
    onShowQr: (vehicle: Vehicle) => void
): ColumnDef<Vehicle>[] => [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "placa",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Vehículo
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const placa = row.getValue("placa") as string;
                const description = row.original.description;

                return (
                    <div className="flex flex-col">
                        <span className="font-bold text-base uppercase">{placa}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-[150px]" title={description}>
                            {description || "Sin descripción"}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: "model",
            header: "Datos Básicos",
            cell: ({ row }) => {
                const model = row.original.model?.name || "Sin modelo";
                const make = row.original.model?.make?.name || "Sin marca";
                const year = row.original.year;
                const chasis = row.original.chasis;

                return (
                    <div className="flex flex-col space-y-1">
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="font-medium">{make}</Badge>
                            <span className="text-sm font-medium">{model}</span>
                        </div>
                        {chasis && <div className="text-xs font-mono text-muted-foreground">VIN: {chasis}</div>}
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>{year}</span>
                        </div>
                    </div>
                )
            },
        },
        {
            accessorKey: "user",
            header: "Propietario",
            cell: ({ row }) => {
                const userName = row.original.user?.name || "Sin usuario";
                const userEmail = row.original.user?.email;

                return (
                    <div className="flex items-center gap-2">
                        <div className="bg-primary/10 p-2 rounded-full">
                            <User className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium">{userName}</span>
                            {userEmail && <span className="text-xs text-muted-foreground">{userEmail}</span>}
                        </div>
                    </div>
                );
            },
        },
        {
            id: "installation",
            header: "Instalación",
            cell: ({ row }) => {
                const installation = row.original.active_installation;

                if (!installation) {
                    return (
                        <Badge variant="secondary" className="text-muted-foreground">
                            Sin instalación
                        </Badge>
                    );
                }

                return (
                    <div className="flex flex-col space-y-1">
                        <div className="flex items-center gap-2">
                            <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                                Activo
                            </Badge>
                            <span className="text-xs font-mono">{installation.device_imei}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>{format(new Date(installation.installed_at), "dd MMM yyyy", { locale: es })}</span>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const vehicle = row.original;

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
                            <DropdownMenuItem
                                onClick={() => navigator.clipboard.writeText(vehicle.id)}
                            >
                                Copiar ID
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onShowQr(vehicle)}>
                                <QrCode className="mr-2 h-4 w-4" /> Código QR (chasis)
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onEdit(vehicle)}>
                                <Pencil className="mr-2 h-4 w-4" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDelete(vehicle)} className="text-red-600">
                                <Trash className="mr-2 h-4 w-4" /> Eliminar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];
