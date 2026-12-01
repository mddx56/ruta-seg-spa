import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Car } from "lucide-react";
import { useMemo, useState } from "react";

import { AlertModal } from "@/components/custom/alert-modal";
import { ClientCollection } from "@/components/data-view/client-collection";
import { ColumnVisibility } from "@/components/data-view/column-visibility";
import { DataPage } from "@/components/data-view/data-page";
import { EmptyState } from "@/components/data-view/empty-state";
import { RowMenu } from "@/components/data-view/row-menu";
import { SimpleToolbar } from "@/components/data-view/simple-toolbar";
import { SortableHeader } from "@/components/data-view/sortable-header";
import { useViewMode } from "@/components/data-view/use-view-mode";
import { Button } from "@/components/ui/button";
import { VehicleTypeIcon } from "@/components/common/vehicle-type-icon";
import { useCatalogCrud } from "@/hooks/use-catalog-crud";
import { useVehicleTypes, VEHICLE_TYPES_QUERY_KEY } from "@/hooks/use-vehicle-types";
import { createVehicleType, deleteVehicleType, updateVehicleType } from "@/services/vehicletype-service";
import type { TypeVehicle, TypeVehicleFormValues } from "@/types/schemas";
import { VehicleTypeCard, VehicleTypeCardSkeleton, vehicleTypeMenuItems, type VehicleTypeActions } from "./components/vehicle-type-card";
import { VehicleTypeFormDialog } from "./components/vehicle-type-form-dialog";

type Dialog = { type: "form"; vehicleType?: TypeVehicle } | { type: "delete"; vehicleType: TypeVehicle } | null;

export default function VehicleTypesPage() {
    const [search, setSearch] = useState("");
    const [mode, setMode] = useViewMode("vehicle-types", "lista");
    const [dialog, setDialog] = useState<Dialog>(null);

    const { data, isLoading, isFetching, refetch } = useVehicleTypes();
    const { save, destroy } = useCatalogCrud<TypeVehicleFormValues, TypeVehicle>({
        queryKey: VEHICLE_TYPES_QUERY_KEY,
        create: createVehicleType,
        update: updateVehicleType,
        remove: deleteVehicleType,
        messages: { created: "Tipo de vehículo creado.", updated: "Tipo de vehículo actualizado.", removed: "Tipo de vehículo eliminado." },
    });

    const closeDialog = () => setDialog(null);

    const actions = useMemo<VehicleTypeActions>(
        () => ({
            onEdit: (vehicleType) => setDialog({ type: "form", vehicleType }),
            onDelete: (vehicleType) => setDialog({ type: "delete", vehicleType }),
        }),
        [],
    );

    const columns = useMemo<ColumnDef<TypeVehicle>[]>(
        () => [
            {
                accessorKey: "name",
                header: ({ column }) => <SortableHeader column={column} title="Nombre" />,
                cell: ({ row }) => (
                    <span className="flex items-center gap-3">
                        <VehicleTypeIcon name={row.original.icon_web} code={row.original.code} color={row.original.color} className="size-7" />
                        <span className="font-medium uppercase">{row.original.name}</span>
                    </span>
                ),
                enableHiding: false,
            },
            {
                id: "color",
                header: "Color",
                cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.color}</span>,
                enableSorting: false,
                meta: { label: "Color" },
            },
            {
                id: "icon_mobile",
                header: "Icono móvil",
                cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.icon_mobile ?? "—"}</span>,
                enableSorting: false,
                meta: { label: "Icono móvil" },
            },
            {
                id: "actions",
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <RowMenu items={vehicleTypeMenuItems(row.original, actions)} />,
                enableHiding: false,
                enableSorting: false,
                meta: { className: "w-[70px]" },
            },
        ],
        [actions],
    );

    const hasSearch = search.trim() !== "";
    const formVehicleType = dialog?.type === "form" ? dialog.vehicleType : undefined;
    const deletingVehicleType = dialog?.type === "delete" ? dialog.vehicleType : undefined;

    return (
        <DataPage title="Tipos de vehículo" description="Clasificación de los vehículos registrados.">
            <SimpleToolbar
                search={search}
                onSearch={setSearch}
                searchPlaceholder="Buscar tipo de vehículo"
                searchLabel="Buscar tipos de vehículo"
                total={data?.data.length}
                singular="tipo"
                plural="tipos"
                mode={mode}
                onModeChange={setMode}
                addLabel="Agregar tipo"
                onAdd={() => setDialog({ type: "form" })}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
            />

            <ClientCollection
                tableId="vehicle-types"
                data={data?.data}
                columns={columns}
                getRowId={(vehicleType) => vehicleType.id}
                mode={mode}
                isLoading={isLoading}
                isFetching={isFetching}
                search={search}
                searchText={(vehicleType) => vehicleType.name}
                renderCard={(vehicleType) => <VehicleTypeCard vehicleType={vehicleType} actions={actions} />}
                cardSkeleton={<VehicleTypeCardSkeleton />}
                empty={
                    <EmptyState
                        icon={Car}
                        title={hasSearch ? "Ningún tipo coincide" : "Todavía no hay tipos de vehículo"}
                        description={hasSearch ? "Prueba con otra búsqueda." : "Agrega la primera para empezar."}
                        action={
                            hasSearch ? (
                                <Button variant="outline" onClick={() => setSearch("")}>
                                    Limpiar búsqueda
                                </Button>
                            ) : (
                                <Button onClick={() => setDialog({ type: "form" })}>
                                    <Plus className="mr-2 h-4 w-4" /> Agregar tipo
                                </Button>
                            )
                        }
                    />
                }
            />

            <VehicleTypeFormDialog
                isOpen={dialog?.type === "form"}
                onClose={closeDialog}
                vehicleType={formVehicleType}
                loading={save.isPending}
                onConfirm={async (values) => {
                    await save.mutateAsync({ item: formVehicleType, values });
                    closeDialog();
                }}
            />

            <AlertModal
                isOpen={dialog?.type === "delete"}
                onClose={closeDialog}
                onConfirm={() => deletingVehicleType && destroy.mutate(deletingVehicleType, { onSettled: closeDialog })}
                loading={destroy.isPending}
                title="¿Eliminar tipo de vehículo?"
                description={`¿Seguro que deseas eliminar el tipo ${deletingVehicleType?.name ?? ""}?`}
                confirmLabel="Eliminar"
            />
        </DataPage>
    );
}
