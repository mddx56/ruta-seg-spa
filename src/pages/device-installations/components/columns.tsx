import { ColumnDef } from "@tanstack/react-table";
import { DeviceInstallation } from "@/types/schemas";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MoreHorizontal, PackageX } from "lucide-react";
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
import { UserPopover } from "./user-popover";
import { VehiclePopover } from "./vehicle-popover";
import { DevicePopover } from "./device-popover";

export const columns = (
    onUninstall: (installation: DeviceInstallation) => void
): ColumnDef<DeviceInstallation>[] => [
        {
            accessorKey: "imei",
            header: "IMEI",
            cell: ({ row }) => {
                const imei = row.getValue("imei") as string;
                if (!imei) return <div className="text-sm">-</div>;
                return <DevicePopover imei={imei} />;
            },
        },
        {
            accessorKey: "chasis",
            header: "Chasis",
            cell: ({ row }) => {
                const chassis = row.getValue("chasis") as string;
                if (!chassis) return <div className="text-sm">-</div>;
                return <VehiclePopover chassis={chassis} />;
            },
        },
        {
            id: "vehicle",
            header: "Vehículo",
            cell: ({ row }) => {
                const vehicle = row.original.vehicle;
                return (
                    <div className="flex flex-col">
                        <span className="font-medium">{vehicle.placa}</span>
                        <span className="text-xs text-muted-foreground">{vehicle.color || "Sin color"}</span>
                    </div>
                );
            },
        },
        {
            id: "created_by",
            header: "Instalado por",
            cell: ({ row }) => {
                const creator = row.original.created_by;
                if (!creator) return <div className="text-sm">-</div>;
                return <UserPopover userId={creator.id} userName={creator.nombre} />;
            },
        },
        {
            accessorKey: "installed_at",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Fecha Instalación
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => {
                const date = row.getValue("installed_at") as string;
                return (
                    <div className="text-sm">
                        {format(new Date(date), "dd/MM/yyyy HH:mm", { locale: es })}
                    </div>
                );
            },
        },
        {
            accessorKey: "removed_at",
            header: "Fecha Desinstalación",
            cell: ({ row }) => {
                const date = row.getValue("removed_at") as string | undefined;
                if (!date) return <div className="text-sm text-muted-foreground">-</div>;
                return (
                    <div className="text-sm">
                        {format(new Date(date), "dd/MM/yyyy HH:mm", { locale: es })}
                    </div>
                );
            },
        },
        {
            accessorKey: "status",
            header: "Estado",
            cell: ({ row }) => {
                const isActive = !row.getValue("removed_at");
                return (
                    <Badge variant={isActive ? "default" : "secondary"}>
                        {isActive ? "Activo" : "Desinstalado"}
                    </Badge>
                );
            },
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const installation = row.original;
                const isActive = !installation.removed_at;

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
                                onClick={() => navigator.clipboard.writeText(installation.installation_id)}
                            >
                                Copiar ID
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {isActive && (
                                <DropdownMenuItem
                                    onClick={() => onUninstall(installation)}
                                    className="text-red-600"
                                >
                                    <PackageX className="mr-2 h-4 w-4" /> Desinstalar
                                </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];
