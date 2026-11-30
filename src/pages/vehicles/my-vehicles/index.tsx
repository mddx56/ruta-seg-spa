import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Car, Plus } from "lucide-react";
import { toast } from "react-hot-toast";

import { ClientCollection } from "@/components/data-view/client-collection";
import { DataPage } from "@/components/data-view/data-page";
import { EmptyState } from "@/components/data-view/empty-state";
import { SimpleToolbar } from "@/components/data-view/simple-toolbar";
import { useViewMode } from "@/components/data-view/use-view-mode";
import { Button } from "@/components/ui/button";
import { createVehicle, getMyVehicles, updateVehicle } from "@/services/vehicle-service";
import { getColors } from "@/services/catalog-service";
import { useAuthStore } from "@/stores/auth-store";
import type { Vehicle, VehicleFormValues } from "@/types/vehicles";
import { VehicleCard, VehicleCardSkeleton } from "../vehicles/components/vehicle-card";
import { useVehicleColumns } from "../vehicles/components/vehicle-columns";
import { vehicleTitle } from "../vehicles/components/vehicle-cells";
import { VehicleModal } from "../vehicles/components/vehicle-modal";

export default function MyVehiclesPage() {
    const queryClient = useQueryClient();
    const userId = useAuthStore((state) => state.user?.id) ?? "";
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<Vehicle | null>(null);
    const [mode, setMode] = useViewMode("my-vehicles", "tarjetas");
    const [search, setSearch] = useState("");

    const { data, isLoading, isFetching, refetch } = useQuery({ queryKey: ["my-vehicles"], queryFn: getMyVehicles });
    const { data: colorsData } = useQuery({ queryKey: ["colors"], queryFn: getColors });

    const colorHex = useMemo(
        () => new Map((colorsData?.data ?? []).map((color) => [color.name, color.hex])),
        [colorsData],
    );

    const refresh = () => queryClient.invalidateQueries({ queryKey: ["my-vehicles"] });

    const createMutation = useMutation({
        mutationFn: (values: VehicleFormValues) => createVehicle(values),
        onSuccess: (response) => {
            refresh();
            setSelected(response.data);
            toast.success("Vehículo registrado. Ahora puedes agregar fotos.");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, values }: { id: string; values: VehicleFormValues }) => updateVehicle(id, values),
        onSuccess: () => {
            refresh();
            setOpen(false);
            setSelected(null);
            toast.success("Vehículo actualizado.");
        },
    });

    const close = () => {
        setOpen(false);
        setSelected(null);
    };

    const edit = (vehicle: Vehicle) => {
        setSelected(vehicle);
        setOpen(true);
    };
    const actions = useMemo(() => ({ onEdit: edit }), []);
    const columns = useVehicleColumns({ showOwner: false, hexByName: colorHex, actions });

    const submit = (values: VehicleFormValues) =>
        selected ? updateMutation.mutateAsync({ id: selected.id, values }) : createMutation.mutateAsync(values);

    return (
        <DataPage title="Mis vehículos" description="Registra tus vehículos y mantén sus datos al día.">
            <SimpleToolbar
                search={search}
                onSearch={setSearch}
                searchPlaceholder="Buscar por placa, marca o modelo"
                searchLabel="Buscar vehículos"
                total={data?.data.length}
                singular="vehículo"
                plural="vehículos"
                mode={mode}
                onModeChange={setMode}
                addLabel="Agregar vehículo"
                onAdd={() => { setSelected(null); setOpen(true); }}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
            />

            <ClientCollection
                tableId="my-vehicles"
                data={data?.data}
                columns={columns}
                getRowId={(vehicle) => vehicle.id}
                mode={mode}
                isLoading={isLoading}
                isFetching={isFetching}
                onRowClick={edit}
                search={search}
                searchText={(vehicle) => `${vehicle.placa ?? ""} ${vehicleTitle(vehicle)}`}
                cardSkeleton={<VehicleCardSkeleton />}
                renderCard={(vehicle) => (
                    <VehicleCard vehicle={vehicle} hexByName={colorHex} showOwner={false} actions={actions} onOpen={edit} />
                )}
                empty={
                    <EmptyState
                        icon={Car}
                        title={search ? "Ningún vehículo coincide" : "Agrega tu primer vehículo"}
                        description={search ? "Prueba con otra búsqueda." : "Registra su placa, marca y modelo para tenerlo siempre a mano."}
                        action={
                            search ? (
                                <Button variant="outline" onClick={() => setSearch("")}>Limpiar búsqueda</Button>
                            ) : (
                                <Button onClick={() => setOpen(true)}>
                                    <Plus className="mr-2 h-4 w-4" /> Agregar vehículo
                                </Button>
                            )
                        }
                    />
                }
            />

            <VehicleModal
                isOpen={open}
                onClose={close}
                onConfirm={submit}
                loading={createMutation.isPending || updateMutation.isPending}
                initialData={selected}
                selfUserId={userId}
            />
        </DataPage>
    );
}
