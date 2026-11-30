import { useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Car, Plus } from "lucide-react";
import { toast } from "react-hot-toast";

import { AlertModal } from "@/components/custom/alert-modal";
import { EmptyState } from "@/components/data-view/empty-state";
import { useViewMode } from "@/components/data-view/use-view-mode";
import { DataPage } from "@/components/data-view/data-page";
import { Button } from "@/components/ui/button";
import { useLiveDevices } from "@/hooks/use-live-devices";
import { getErrorMessage } from "@/lib/api-error";
import { getColors } from "@/services/catalog-service";
import { getMakes } from "@/services/make-service";
import { createVehicle, deleteVehicle, getVehicleById, getVehicles, updateVehicle } from "@/services/vehicle-service";
import { getVehicleTypes } from "@/services/vehicletype-service";
import type { Vehicle, VehicleFormValues } from "@/types/vehicles";
import { VehicleDetailSheet } from "./components/vehicle-detail-sheet";
import { VehicleModal } from "./components/vehicle-modal";
import { VehicleQrModal } from "./components/vehicle-qr-modal";
import { VehicleCollection } from "./components/vehicle-collection";
import { VehicleToolbar } from "./components/vehicle-toolbar";
import { PAGE_SIZES, useVehicleFilters } from "./lib/use-vehicle-filters";

const LIST_INCLUDES = "User,Model,Model.Make,Model.VehicleType,Model.Subtype,Installations";

export default function VehiclesPage() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const location = useLocation();
    const { id: detailId } = useParams<{ id: string }>();
    const [filters, setFilters] = useVehicleFilters();
    const [mode, setMode] = useViewMode("vehicles", "lista");

    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [qrOpen, setQrOpen] = useState(false);
    const [selected, setSelected] = useState<Vehicle | null>(null);

    const { data: list, isLoading, isFetching, refetch } = useQuery({
        queryKey: ["vehicles", "list", filters],
        queryFn: () =>
            getVehicles({
                page: filters.page,
                perPage: filters.size,
                search: filters.q,
                order: "desc",
                sort: "created_at",
                includes: LIST_INCLUDES,
                vehicleTypeId: filters.type ?? undefined,
                makeId: filters.make ?? undefined,
                hasGps: filters.gps ? filters.gps === "con" : undefined,
            }),
        placeholderData: keepPreviousData,
    });

    const { data: detail, isLoading: detailLoading } = useQuery({
        queryKey: ["vehicles", "detail", detailId],
        queryFn: () => getVehicleById(detailId as string),
        enabled: !!detailId,
    });

    const { data: typesData } = useQuery({ queryKey: ["vehicleTypes"], queryFn: getVehicleTypes });
    const { data: makesData } = useQuery({ queryKey: ["makes"], queryFn: getMakes });
    const { data: colorsData } = useQuery({ queryKey: ["colors"], queryFn: getColors });
    const live = useLiveDevices();

    const hexByName = useMemo(
        () => new Map((colorsData?.data ?? []).map((color) => [color.name, color.hex])),
        [colorsData],
    );

    const refresh = () => queryClient.invalidateQueries({ queryKey: ["vehicles"] });

    const saveMutation = useMutation({
        mutationFn: (values: VehicleFormValues) => (selected ? updateVehicle(selected.id, values) : createVehicle(values)),
        onSuccess: () => {
            toast.success(selected ? "Vehículo actualizado." : "Vehículo creado.");
            refresh();
            closeForm();
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteVehicle(id),
        onSuccess: () => {
            toast.success("Vehículo dado de baja.");
            refresh();
            setDeleteOpen(false);
            setSelected(null);
            if (detailId) closeDetail();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    const closeForm = () => {
        setFormOpen(false);
        setSelected(null);
    };

    const detailPath = (id?: string) => ({ pathname: id ? `/vehicles/${id}` : "/vehicles", search: location.search });
    const openDetail = (vehicle: Vehicle) => navigate(detailPath(vehicle.id));
    const closeDetail = () => navigate(detailPath());

    const edit = (vehicle: Vehicle) => {
        if (detailId) closeDetail();
        setSelected(vehicle);
        setFormOpen(true);
    };
    const remove = (vehicle: Vehicle) => {
        setSelected(vehicle);
        setDeleteOpen(true);
    };
    const showQr = (vehicle: Vehicle) => {
        setSelected(vehicle);
        setQrOpen(true);
    };

    const hasFilters = !!(filters.q || filters.gps || filters.type || filters.make);
    const clearFilters = () => setFilters({ q: null, gps: null, type: null, make: null, page: 1 });

    const detailVehicle = detail?.data;
    const detailLive = live.get(detailVehicle?.active_installation?.device_imei ?? "");

    return (
        <DataPage title="Vehículos" description="Vehículos registrados, sus dueños y su GPS.">
                <VehicleToolbar
                    filters={filters}
                    onChange={(changes) => setFilters(changes as Parameters<typeof setFilters>[0])}
                    types={typesData?.data ?? []}
                    makes={makesData?.data ?? []}
                    total={list?.pagination.total}
                    mode={mode}
                    onModeChange={setMode}
                    onAdd={() => { setSelected(null); setFormOpen(true); }}
                    onRefresh={() => refetch()}
                    isRefreshing={isFetching}
                />

                <VehicleCollection
                    vehicles={list?.data}
                    mode={mode}
                    isLoading={isLoading}
                    isFetching={isFetching}
                    live={live}
                    hexByName={hexByName}
                    showOwner
                    actions={{ onView: openDetail, onEdit: edit, onQr: showQr, onDelete: remove }}
                    onOpen={openDetail}
                    empty={
                        <EmptyState
                            icon={Car}
                            title={hasFilters ? "Ningún vehículo coincide" : "Todavía no hay vehículos"}
                            description={hasFilters ? "Prueba con otra búsqueda o quita los filtros." : "Agrega el primero para empezar."}
                            action={
                                hasFilters ? (
                                    <Button variant="outline" onClick={clearFilters}>Limpiar filtros</Button>
                                ) : (
                                    <Button onClick={() => { setSelected(null); setFormOpen(true); }}>
                                        <Plus className="mr-2 h-4 w-4" /> Agregar vehículo
                                    </Button>
                                )
                            }
                        />
                    }
                    pagination={{
                        data: list?.pagination,
                        sizes: PAGE_SIZES,
                        onPageChange: (page) => setFilters({ page }),
                        onSizeChange: (size) => setFilters({ size, page: 1 }),
                    }}
                />

                <VehicleDetailSheet
                    open={!!detailId}
                    vehicle={detailVehicle}
                    isLoading={detailLoading}
                    live={detailLive}
                    hexByName={hexByName}
                    onClose={closeDetail}
                    onEdit={edit}
                    onQr={showQr}
                    onDelete={remove}
                />

                <VehicleModal
                    isOpen={formOpen}
                    onClose={closeForm}
                    onConfirm={(values) => saveMutation.mutateAsync(values)}
                    loading={saveMutation.isPending}
                    initialData={selected}
                />

                <VehicleQrModal isOpen={qrOpen} onClose={() => { setQrOpen(false); setSelected(null); }} vehicle={selected} />

                <AlertModal
                    isOpen={deleteOpen}
                    onClose={() => { setDeleteOpen(false); setSelected(null); }}
                    onConfirm={() => selected && deleteMutation.mutate(selected.id)}
                    loading={deleteMutation.isPending}
                    title="¿Dar de baja este vehículo?"
                    description="Dejará de aparecer en las listas."
                    confirmLabel="Dar de baja"
                />
        </DataPage>
    );
}
