import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Palette, Plus } from "lucide-react";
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
import { createColor, deleteColor, getColors, updateColor } from "@/services/catalog-service";
import type { Color } from "@/types/models";
import { ColorCard, ColorCardSkeleton, ColorSwatch, colorMenuItems, type ColorActions } from "./components/color-card";
import { ColorModal, type ColorFormValues } from "./components/color-modal";

type Dialog = { type: "form"; color?: Color } | { type: "delete"; color: Color } | null;

export default function ColorsPage() {
    const [search, setSearch] = useState("");
    const [mode, setMode] = useViewMode("colors", "tarjetas");
    const [dialog, setDialog] = useState<Dialog>(null);

    const { data, isLoading, isFetching, refetch } = useQuery({ queryKey: ["colors"], queryFn: getColors });
    const { save, destroy } = useCatalogCrud<ColorFormValues, Color>({
        queryKey: ["colors"],
        create: createColor,
        update: updateColor,
        remove: deleteColor,
        messages: { created: "Color creado.", updated: "Color actualizado.", removed: "Color eliminado." },
    });

    const closeDialog = () => setDialog(null);

    const actions = useMemo<ColorActions>(
        () => ({
            onEdit: (color) => setDialog({ type: "form", color }),
            onDelete: (color) => setDialog({ type: "delete", color }),
        }),
        [],
    );

    const columns = useMemo<ColumnDef<Color>[]>(
        () => [
            {
                accessorKey: "name",
                header: ({ column }) => <SortableHeader column={column} title="Color" />,
                cell: ({ row }) => (
                    <span className="flex items-center gap-3">
                        <ColorSwatch hex={row.original.hex} />
                        <span className="font-medium">{row.original.name}</span>
                    </span>
                ),
                enableHiding: false,
            },
            {
                id: "hex",
                header: "Código",
                cell: ({ row }) => <span className="font-mono text-xs uppercase">{row.original.hex ?? "—"}</span>,
                enableSorting: false,
                meta: { label: "Código" },
            },
            {
                id: "actions",
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <RowMenu items={colorMenuItems(row.original, actions)} />,
                enableHiding: false,
                enableSorting: false,
                meta: { className: "w-[70px]" },
            },
        ],
        [actions],
    );

    const hasSearch = search.trim() !== "";
    const formColor = dialog?.type === "form" ? dialog.color : undefined;
    const deletingColor = dialog?.type === "delete" ? dialog.color : undefined;

    return (
        <DataPage title="Colores" description="Lista general. En cada modelo eliges cuáles están disponibles al registrar un vehículo.">
            <SimpleToolbar
                search={search}
                onSearch={setSearch}
                searchPlaceholder="Buscar color"
                searchLabel="Buscar colores"
                total={data?.data?.length}
                singular="color"
                plural="colores"
                mode={mode}
                onModeChange={setMode}
                addLabel="Agregar color"
                onAdd={() => setDialog({ type: "form" })}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
            />

            <ClientCollection
                tableId="colors"
                data={data?.data}
                columns={columns}
                getRowId={(color) => color.id}
                mode={mode}
                isLoading={isLoading}
                isFetching={isFetching}
                search={search}
                searchText={(color) => `${color.name} ${color.hex ?? ""}`}
                renderCard={(color) => <ColorCard color={color} actions={actions} />}
                cardSkeleton={<ColorCardSkeleton />}
                empty={
                    <EmptyState
                        icon={Palette}
                        title={hasSearch ? "Ningún color coincide" : "Todavía no hay colores"}
                        description={hasSearch ? "Prueba con otra búsqueda." : "Agrega el primero para empezar."}
                        action={
                            hasSearch ? (
                                <Button variant="outline" onClick={() => setSearch("")}>
                                    Limpiar búsqueda
                                </Button>
                            ) : (
                                <Button onClick={() => setDialog({ type: "form" })}>
                                    <Plus className="mr-2 h-4 w-4" /> Agregar color
                                </Button>
                            )
                        }
                    />
                }
            />

            <ColorModal
                isOpen={dialog?.type === "form"}
                onClose={closeDialog}
                initialData={formColor ?? null}
                loading={save.isPending}
                onConfirm={async (values) => {
                    await save.mutateAsync({ item: formColor, values });
                    closeDialog();
                }}
            />

            <AlertModal
                isOpen={dialog?.type === "delete"}
                onClose={closeDialog}
                onConfirm={() => deletingColor && destroy.mutate(deletingColor, { onSettled: closeDialog })}
                loading={destroy.isPending}
                title="¿Eliminar este color?"
                description="Dejará de ofrecerse al registrar vehículos. Los vehículos que ya lo tienen no cambian."
                confirmLabel="Eliminar"
            />
        </DataPage>
    );
}
