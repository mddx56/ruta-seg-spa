import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Tag } from "lucide-react";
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
import { useCatalogCrud } from "@/hooks/use-catalog-crud";
import { createMake, deleteMake, getMakes, updateMake } from "@/services/make-service";
import type { Make, MakeFormValues } from "@/types/makes";
import { MakeCard, MakeCardSkeleton, makeMenuItems, type MakeActions } from "./components/make-card";
import { MakeFormDialog } from "./components/make-form-dialog";

type Dialog = { type: "form"; make?: Make } | { type: "delete"; make: Make } | null;

export default function MakesPage() {
    const [search, setSearch] = useState("");
    const [mode, setMode] = useViewMode("makes", "lista");
    const [dialog, setDialog] = useState<Dialog>(null);

    const { data, isLoading, isFetching, refetch } = useQuery({ queryKey: ["makes"], queryFn: getMakes });
    const { save, destroy } = useCatalogCrud<MakeFormValues, Make>({
        queryKey: ["makes"],
        create: createMake,
        update: updateMake,
        remove: deleteMake,
        messages: { created: "Marca creada.", updated: "Marca actualizada.", removed: "Marca eliminada." },
    });

    const closeDialog = () => setDialog(null);

    const actions = useMemo<MakeActions>(
        () => ({
            onEdit: (make) => setDialog({ type: "form", make }),
            onDelete: (make) => setDialog({ type: "delete", make }),
        }),
        [],
    );

    const columns = useMemo<ColumnDef<Make>[]>(
        () => [
            {
                accessorKey: "name",
                header: ({ column }) => <SortableHeader column={column} title="Nombre" />,
                cell: ({ row }) => <span className="font-medium uppercase">{row.original.name}</span>,
                enableHiding: false,
            },
            {
                id: "actions",
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <RowMenu items={makeMenuItems(row.original, actions)} />,
                enableHiding: false,
                enableSorting: false,
                meta: { className: "w-[70px]" },
            },
        ],
        [actions],
    );

    const hasSearch = search.trim() !== "";
    const formMake = dialog?.type === "form" ? dialog.make : undefined;
    const deletingMake = dialog?.type === "delete" ? dialog.make : undefined;

    return (
        <DataPage title="Marcas" description="Fabricantes disponibles al registrar modelos y vehículos.">
            <SimpleToolbar
                search={search}
                onSearch={setSearch}
                searchPlaceholder="Buscar marca"
                searchLabel="Buscar marcas"
                total={data?.data.length}
                singular="marca"
                plural="marcas"
                mode={mode}
                onModeChange={setMode}
                addLabel="Agregar marca"
                onAdd={() => setDialog({ type: "form" })}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
            />

            <ClientCollection
                tableId="makes"
                data={data?.data}
                columns={columns}
                getRowId={(make) => make.id}
                mode={mode}
                isLoading={isLoading}
                isFetching={isFetching}
                search={search}
                searchText={(make) => make.name}
                renderCard={(make) => <MakeCard make={make} actions={actions} />}
                cardSkeleton={<MakeCardSkeleton />}
                empty={
                    <EmptyState
                        icon={Tag}
                        title={hasSearch ? "Ninguna marca coincide" : "Todavía no hay marcas"}
                        description={hasSearch ? "Prueba con otra búsqueda." : "Agrega la primera para empezar."}
                        action={
                            hasSearch ? (
                                <Button variant="outline" onClick={() => setSearch("")}>
                                    Limpiar búsqueda
                                </Button>
                            ) : (
                                <Button onClick={() => setDialog({ type: "form" })}>
                                    <Plus className="mr-2 h-4 w-4" /> Agregar marca
                                </Button>
                            )
                        }
                    />
                }
            />

            <MakeFormDialog
                isOpen={dialog?.type === "form"}
                onClose={closeDialog}
                make={formMake}
                loading={save.isPending}
                onConfirm={async (values) => {
                    await save.mutateAsync({ item: formMake, values });
                    closeDialog();
                }}
            />

            <AlertModal
                isOpen={dialog?.type === "delete"}
                onClose={closeDialog}
                onConfirm={() => deletingMake && destroy.mutate(deletingMake, { onSettled: closeDialog })}
                loading={destroy.isPending}
                title="¿Eliminar marca?"
                description={`¿Seguro que deseas eliminar la marca ${deletingMake?.name ?? ""}?`}
                confirmLabel="Eliminar"
            />
        </DataPage>
    );
}
