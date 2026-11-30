import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Layers, Plus } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCatalogCrud } from "@/hooks/use-catalog-crud";
import { createSubtype, deleteSubtype, getSubtypes, updateSubtype } from "@/services/catalog-service";
import { getVehicleTypes } from "@/services/vehicletype-service";
import type { Subtype } from "@/types/models";
import { SubtypeCard, SubtypeCardSkeleton, subtypeMenuItems, type SubtypeActions } from "./components/subtype-card";
import { SubtypeModal, type SubtypeFormValues } from "./components/subtype-modal";

const ALL = "all";
const NO_TYPE = "Sin tipo";

type Dialog = { type: "form"; subtype?: Subtype } | { type: "delete"; subtype: Subtype } | null;

export default function SubtypesPage() {
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState(ALL);
    const [mode, setMode] = useViewMode("subtypes", "lista");
    const [dialog, setDialog] = useState<Dialog>(null);

    const { data: subtypesData, isLoading, isFetching, refetch } = useQuery({ queryKey: ["subtypes", "all"], queryFn: () => getSubtypes() });
    const { data: typesData } = useQuery({ queryKey: ["vehicleTypes"], queryFn: getVehicleTypes });

    const { save, destroy } = useCatalogCrud<SubtypeFormValues, Subtype>({
        queryKey: ["subtypes"],
        create: createSubtype,
        update: updateSubtype,
        remove: deleteSubtype,
        messages: { created: "Subtipo creado.", updated: "Subtipo actualizado.", removed: "Subtipo eliminado." },
    });

    const types = useMemo(() => typesData?.data ?? [], [typesData]);
    const typeNames = useMemo(() => new Map(types.map((type) => [type.id, type.name])), [types]);
    const typeNameOf = (subtype: Subtype) => typeNames.get(subtype.vehicle_type_id ?? "") ?? NO_TYPE;

    const subtypes = useMemo(
        () => (subtypesData?.data ?? []).filter((subtype) => typeFilter === ALL || subtype.vehicle_type_id === typeFilter),
        [subtypesData, typeFilter],
    );

    const closeDialog = () => setDialog(null);

    const actions = useMemo<SubtypeActions>(
        () => ({
            onEdit: (subtype) => setDialog({ type: "form", subtype }),
            onDelete: (subtype) => setDialog({ type: "delete", subtype }),
        }),
        [],
    );

    const columns = useMemo<ColumnDef<Subtype>[]>(
        () => [
            {
                accessorKey: "name",
                header: ({ column }) => <SortableHeader column={column} title="Subtipo" />,
                cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
                enableHiding: false,
            },
            {
                id: "type",
                header: "Tipo de vehículo",
                cell: ({ row }) => <Badge variant="secondary">{typeNames.get(row.original.vehicle_type_id ?? "") ?? NO_TYPE}</Badge>,
                enableSorting: false,
                meta: { label: "Tipo de vehículo" },
            },
            {
                id: "actions",
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <RowMenu items={subtypeMenuItems(row.original, actions)} />,
                enableHiding: false,
                enableSorting: false,
                meta: { className: "w-[70px]" },
            },
        ],
        [actions, typeNames],
    );

    const hasFilters = search.trim() !== "" || typeFilter !== ALL;
    const clearFilters = () => {
        setSearch("");
        setTypeFilter(ALL);
    };
    const formSubtype = dialog?.type === "form" ? dialog.subtype : undefined;
    const deletingSubtype = dialog?.type === "delete" ? dialog.subtype : undefined;

    return (
        <DataPage title="Subtipos" description="Subtipos de cada tipo de vehículo. Son opcionales al registrar un modelo.">
            <SimpleToolbar
                search={search}
                onSearch={setSearch}
                searchPlaceholder="Buscar subtipo"
                searchLabel="Buscar subtipos"
                total={subtypes.length}
                singular="subtipo"
                plural="subtipos"
                mode={mode}
                onModeChange={setMode}
                addLabel="Agregar subtipo"
                onAdd={() => setDialog({ type: "form" })}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
                filters={
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="h-9 w-[180px] border-0 shadow-none focus:ring-0">
                            <SelectValue placeholder="Tipo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>Todos los tipos</SelectItem>
                            {types.map((type) => (
                                <SelectItem key={type.id} value={type.id}>
                                    {type.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                }
            />

            <ClientCollection
                tableId="subtypes"
                data={subtypes}
                columns={columns}
                getRowId={(subtype) => subtype.id}
                mode={mode}
                isLoading={isLoading}
                isFetching={isFetching}
                search={search}
                searchText={(subtype) => `${subtype.name} ${typeNameOf(subtype)}`}
                renderCard={(subtype) => <SubtypeCard subtype={subtype} typeName={typeNameOf(subtype)} actions={actions} />}
                cardSkeleton={<SubtypeCardSkeleton />}
                empty={
                    <EmptyState
                        icon={Layers}
                        title={hasFilters ? "Ningún subtipo coincide" : "Todavía no hay subtipos"}
                        description={hasFilters ? "Prueba con otra búsqueda o quita los filtros." : "Agrega el primero para empezar."}
                        action={
                            hasFilters ? (
                                <Button variant="outline" onClick={clearFilters}>
                                    Limpiar filtros
                                </Button>
                            ) : (
                                <Button onClick={() => setDialog({ type: "form" })}>
                                    <Plus className="mr-2 h-4 w-4" /> Agregar subtipo
                                </Button>
                            )
                        }
                    />
                }
            />

            <SubtypeModal
                isOpen={dialog?.type === "form"}
                onClose={closeDialog}
                initialData={formSubtype ?? null}
                vehicleTypes={types}
                loading={save.isPending}
                onConfirm={async (values) => {
                    await save.mutateAsync({ item: formSubtype, values });
                    closeDialog();
                }}
            />

            <AlertModal
                isOpen={dialog?.type === "delete"}
                onClose={closeDialog}
                onConfirm={() => deletingSubtype && destroy.mutate(deletingSubtype, { onSettled: closeDialog })}
                loading={destroy.isPending}
                title="¿Eliminar este subtipo?"
                description="Los modelos que lo usan quedarán sin subtipo."
                confirmLabel="Eliminar"
            />
        </DataPage>
    );
}
