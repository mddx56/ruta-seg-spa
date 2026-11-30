import { useQuery } from "@tanstack/react-query";
import { Plus, Shapes } from "lucide-react";
import { useMemo, useState } from "react";

import { AlertModal } from "@/components/custom/alert-modal";
import { DataPage } from "@/components/data-view/data-page";
import { EmptyState } from "@/components/data-view/empty-state";
import { SimpleToolbar } from "@/components/data-view/simple-toolbar";
import { useViewMode } from "@/components/data-view/use-view-mode";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCatalogCrud } from "@/hooks/use-catalog-crud";
import { createModel, deleteModel, getModels, updateModel } from "@/services/model-service";
import { getVehicleTypes } from "@/services/vehicletype-service";
import type { Model, ModelFormValues } from "@/types/models";
import { ModelCollection, type ModelActions } from "./components/model-collection";
import { ModelModal } from "./components/model-modal";

const ALL_TYPES = "all";

type Dialog = { type: "form"; item?: Model } | { type: "delete"; item: Model } | null;

export default function ModelsPage() {
    const [mode, setMode] = useViewMode("models", "lista");
    const [search, setSearch] = useState("");
    const [typeId, setTypeId] = useState(ALL_TYPES);
    const [dialog, setDialog] = useState<Dialog>(null);

    const { data, isLoading, isFetching, refetch } = useQuery({ queryKey: ["models"], queryFn: () => getModels() });
    const { data: typesData } = useQuery({ queryKey: ["vehicleTypes"], queryFn: getVehicleTypes });

    const { save, destroy } = useCatalogCrud<ModelFormValues, Model>({
        queryKey: ["models"],
        create: createModel,
        update: updateModel,
        remove: deleteModel,
        messages: { created: "Modelo creado correctamente.", updated: "Modelo actualizado correctamente.", removed: "Modelo eliminado correctamente." },
    });

    const models = useMemo(
        () => (typeId === ALL_TYPES ? data?.data : data?.data.filter((model) => model.vehicle_type.id === typeId)),
        [data, typeId],
    );

    const actions = useMemo<ModelActions>(
        () => ({
            onEdit: (item) => setDialog({ type: "form", item }),
            onDelete: (item) => setDialog({ type: "delete", item }),
        }),
        [],
    );

    const closeDialog = () => setDialog(null);
    const openForm = () => setDialog({ type: "form" });
    const hasFilters = search.trim() !== "" || typeId !== ALL_TYPES;

    return (
        <DataPage title="Modelos" description="Modelos de vehículo por marca y tipo.">
            <SimpleToolbar
                search={search}
                onSearch={setSearch}
                searchPlaceholder="Buscar por marca, modelo, tipo o subtipo"
                searchLabel="Buscar modelos"
                total={models?.length}
                singular="modelo"
                plural="modelos"
                mode={mode}
                onModeChange={setMode}
                addLabel="Agregar"
                onAdd={openForm}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
                filters={
                    <Select value={typeId} onValueChange={setTypeId}>
                        <SelectTrigger className="h-9 w-[170px] border-0 shadow-none focus:ring-0" aria-label="Filtrar por tipo de vehículo">
                            <SelectValue placeholder="Tipo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL_TYPES}>Todos los tipos</SelectItem>
                            {typesData?.data.map((type) => (
                                <SelectItem key={type.id} value={type.id}>
                                    {type.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                }
            />

            <ModelCollection
                models={models}
                mode={mode}
                isLoading={isLoading}
                isFetching={isFetching}
                search={search}
                actions={actions}
                empty={
                    <EmptyState
                        icon={Shapes}
                        title={hasFilters ? "Ningún modelo coincide" : "Todavía no hay modelos"}
                        description={hasFilters ? "Prueba con otra búsqueda o cambia el tipo." : "Agrega el primero para empezar."}
                        action={
                            hasFilters ? (
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setSearch("");
                                        setTypeId(ALL_TYPES);
                                    }}
                                >
                                    Limpiar filtros
                                </Button>
                            ) : (
                                <Button onClick={openForm}>
                                    <Plus className="mr-2 h-4 w-4" /> Agregar modelo
                                </Button>
                            )
                        }
                    />
                }
            />

            <ModelModal
                isOpen={dialog?.type === "form"}
                onClose={closeDialog}
                initialData={dialog?.type === "form" ? dialog.item : undefined}
                loading={save.isPending}
                onConfirm={async (values) => {
                    await save.mutateAsync({ item: dialog?.type === "form" ? dialog.item : undefined, values });
                    closeDialog();
                }}
            />

            <AlertModal
                isOpen={dialog?.type === "delete"}
                onClose={closeDialog}
                onConfirm={() => dialog?.type === "delete" && destroy.mutate(dialog.item, { onSuccess: closeDialog })}
                loading={destroy.isPending}
                title="¿Eliminar este modelo?"
                description="Esta acción no se puede deshacer."
                confirmLabel="Eliminar"
            />
        </DataPage>
    );
}
