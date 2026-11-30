import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { useMemo, type ReactNode } from "react";

import { ClientCollection } from "@/components/data-view/client-collection";
import { ColumnVisibility } from "@/components/data-view/column-visibility";
import { RowMenu, type RowMenuItem } from "@/components/data-view/row-menu";
import { SortableHeader } from "@/components/data-view/sortable-header";
import type { ViewMode } from "@/components/data-view/use-view-mode";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Model } from "@/types/models";

export interface ModelActions {
    onEdit: (model: Model) => void;
    onDelete: (model: Model) => void;
}

const searchText = (model: Model) =>
    [model.name, model.make.make_name, model.vehicle_type.type_name, model.subtype?.name, model.engine_cc].filter(Boolean).join(" ");

const menuItems = (model: Model, actions: ModelActions): RowMenuItem[] => [
    { label: "Editar", icon: Pencil, onSelect: () => actions.onEdit(model) },
    { label: "Eliminar", icon: Trash2, onSelect: () => actions.onDelete(model), separated: true, destructive: true },
];

function ModelCard({ model, actions }: { model: Model; actions: ModelActions }) {
    return (
        <Card className="space-y-2 p-3">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="truncate font-medium">{model.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{model.make.make_name}</p>
                </div>
                <RowMenu items={menuItems(model, actions)} compact />
            </div>
            <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">{model.vehicle_type.type_name}</Badge>
                {model.subtype && <Badge variant="outline">{model.subtype.name}</Badge>}
                {model.engine_cc && <Badge variant="outline">{model.engine_cc} cc</Badge>}
            </div>
        </Card>
    );
}

function ModelCardSkeleton() {
    return (
        <Card className="space-y-2 p-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-24" />
        </Card>
    );
}

interface ModelCollectionProps {
    models?: Model[];
    mode: ViewMode;
    isLoading: boolean;
    isFetching: boolean;
    search: string;
    actions: ModelActions;
    empty: ReactNode;
}

export function ModelCollection({ models, mode, isLoading, isFetching, search, actions, empty }: ModelCollectionProps) {
    const columns = useMemo<ColumnDef<Model>[]>(
        () => [
            {
                id: "make",
                accessorFn: (model) => model.make.make_name,
                header: ({ column }) => <SortableHeader column={column} title="Marca" />,
                enableHiding: false,
            },
            {
                id: "name",
                accessorKey: "name",
                header: ({ column }) => <SortableHeader column={column} title="Modelo" />,
                cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
                enableHiding: false,
            },
            {
                id: "type",
                accessorFn: (model) => model.vehicle_type.type_name,
                header: ({ column }) => <SortableHeader column={column} title="Tipo" />,
                meta: { label: "Tipo" },
            },
            {
                id: "subtype",
                accessorFn: (model) => model.subtype?.name ?? "",
                header: ({ column }) => <SortableHeader column={column} title="Subtipo" />,
                cell: ({ row }) => row.original.subtype?.name ?? "—",
                meta: { label: "Subtipo" },
            },
            {
                id: "engine",
                accessorFn: (model) => model.engine_cc ?? 0,
                header: ({ column }) => <SortableHeader column={column} title="Cilindrada" />,
                cell: ({ row }) => (row.original.engine_cc ? `${row.original.engine_cc} cc` : "—"),
                meta: { label: "Cilindrada" },
            },
            {
                id: "actions",
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <RowMenu items={menuItems(row.original, actions)} />,
                enableHiding: false,
                meta: { className: "w-[70px]" },
            },
        ],
        [actions],
    );

    return (
        <ClientCollection
            tableId="models"
            data={models}
            columns={columns}
            getRowId={(model) => model.id}
            mode={mode}
            isLoading={isLoading}
            isFetching={isFetching}
            search={search}
            searchText={searchText}
            empty={empty}
            cardSkeleton={<ModelCardSkeleton />}
            renderCard={(model) => <ModelCard model={model} actions={actions} />}
        />
    );
}
