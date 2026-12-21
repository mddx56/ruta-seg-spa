import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Smartphone } from "lucide-react";
import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { AlertModal } from "@/components/custom/alert-modal";
import { DataPage } from "@/components/data-view/data-page";
import { EmptyState } from "@/components/data-view/empty-state";
import { useViewMode } from "@/components/data-view/use-view-mode";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { P } from "@/lib/permissions";
import { deviceService } from "@/services/device-service";
import { usePermission } from "@/hooks/use-access";
import type { Device } from "@/types/schemas";
import type { DeviceActions } from "./components/device-actions";
import { DeviceCollection } from "./components/device-collection";
import { DeviceDetailModal } from "./components/device-detail-modal";
import { DeviceExportModal } from "./components/device-export-modal";
import { DeviceImportModal } from "./components/device-import-modal";
import { DeviceModal } from "./components/device-modal";
import { DeviceQrModal } from "./components/device-qr-modal";
import { DeviceTransferModal } from "./components/device-transfer-modal";
import { DeviceToolbar } from "./components/device-toolbar";
import { exportDevicesToExcel } from "./lib/export-devices";
import { PAGE_SIZES, sortingOf, statusOf, useDeviceFilters } from "./lib/use-device-filters";

type DeviceDetail = ComponentProps<typeof DeviceDetailModal>["data"];

type Dialog =
    | { type: "form"; device?: Device }
    | { type: "toggle" | "qr" | "detail" | "transfer"; device: Device }
    | { type: "export" }
    | { type: "import" }
    | null;

async function fetchDetail(imei: string): Promise<DeviceDetail> {
    const result = (await deviceService.getDevice(imei)) as unknown as { data?: DeviceDetail } & NonNullable<DeviceDetail>;
    return result.data ?? result;
}

export default function DevicePage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const isAllowed = usePermission(P.devices.view);
    const canTransfer = usePermission(P.platform.transferDevice);

    const [filters, setFilters] = useDeviceFilters();
    const [mode, setMode] = useViewMode("devices", "lista");
    const [dialog, setDialog] = useState<Dialog>(null);

    useEffect(() => {
        if (!isAllowed) navigate("/", { replace: true });
    }, [isAllowed, navigate]);

    const sorting = sortingOf(filters);

    const { data: list, isLoading, isFetching, refetch } = useQuery({
        queryKey: ["devices", "list", filters],
        queryFn: () =>
            deviceService.getDevicesList({
                page: filters.page,
                limit: filters.size,
                search: filters.q || undefined,
                sort: sorting[0]?.id,
                order: sorting[0]?.desc ? "desc" : "asc",
                status: statusOf(filters.estado),
            }),
        placeholderData: keepPreviousData,
        enabled: isAllowed,
    });

    const detailImei = dialog?.type === "detail" ? dialog.device.imei : null;
    const { data: detail, isLoading: detailLoading } = useQuery({
        queryKey: ["devices", "detail", detailImei],
        queryFn: () => fetchDetail(detailImei as string),
        enabled: !!detailImei,
    });

    const refresh = () => queryClient.invalidateQueries({ queryKey: ["devices"] });
    const closeDialog = () => setDialog(null);

    const toggleStatus = useMutation({
        mutationFn: (device: Device) => deviceService.deleteDevice(device.imei),
        onSuccess: (_result, device) => {
            refresh();
            toast.success(device.status ? "Dispositivo deshabilitado." : "Dispositivo habilitado.");
            closeDialog();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    const transfer = useMutation({
        mutationFn: ({ device, tenantId }: { device: Device; tenantId: string }) => deviceService.transferDevice(device.imei, tenantId),
        onSuccess: () => {
            refresh();
            toast.success("Dispositivo transferido.");
            closeDialog();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    const exportExcel = useMutation({
        mutationFn: exportDevicesToExcel,
        onSuccess: () => {
            toast.success("Exportación de dispositivos completada.");
            closeDialog();
        },
        onError: () => toast.error("No pudimos exportar los dispositivos."),
    });

    const actions = useMemo<DeviceActions>(
        () => ({
            onView: (device) => setDialog({ type: "detail", device }),
            onEdit: (device) => setDialog({ type: "form", device }),
            onShowQr: (device) => setDialog({ type: "qr", device }),
            onToggleStatus: (device) => setDialog({ type: "toggle", device }),
            onTransfer: canTransfer ? (device) => setDialog({ type: "transfer", device }) : undefined,
        }),
        [canTransfer],
    );

    if (!isAllowed) return null;

    const target = dialog && "device" in dialog ? dialog.device : undefined;
    const hasFilters = !!filters.q || filters.estado !== "activos";

    return (
        <DataPage title="Dispositivos" description="Rastreadores GPS registrados y su estado de instalación.">
            <DeviceToolbar
                filters={filters}
                onChange={(changes) => setFilters(changes as Parameters<typeof setFilters>[0])}
                total={list?.pagination?.total}
                mode={mode}
                onModeChange={setMode}
                onAdd={() => setDialog({ type: "form" })}
                onExport={() => setDialog({ type: "export" })}
                exporting={exportExcel.isPending}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
            />

            <DeviceCollection
                devices={list?.data}
                mode={mode}
                isLoading={isLoading}
                isFetching={isFetching}
                actions={actions}
                empty={
                    <EmptyState
                        icon={Smartphone}
                        title={hasFilters ? "Ningún dispositivo coincide" : "Todavía no hay dispositivos"}
                        description={hasFilters ? "Prueba con otra búsqueda o cambia el estado." : "Registra el primero para empezar."}
                        action={
                            hasFilters ? (
                                <Button variant="outline" onClick={() => setFilters({ q: null, estado: null, page: 1 })}>
                                    Limpiar filtros
                                </Button>
                            ) : (
                                <Button onClick={() => setDialog({ type: "form" })}>
                                    <Plus className="mr-2 h-4 w-4" /> Agregar dispositivo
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
                sort={{
                    sorting,
                    onSortingChange: ([next]) =>
                        setFilters({ orden: (next?.id as typeof filters.orden) ?? null, dir: next?.desc ? "desc" : "asc", page: 1 }),
                }}
            />

            <DeviceModal
                open={dialog?.type === "form"}
                onOpenChange={(open) => !open && closeDialog()}
                initialData={dialog?.type === "form" ? dialog.device ?? null : null}
                onSuccess={refresh}
            />

            <DeviceDetailModal isOpen={dialog?.type === "detail"} onClose={closeDialog} data={detail ?? null} loading={detailLoading} />

            <DeviceQrModal isOpen={dialog?.type === "qr"} onClose={closeDialog} device={dialog?.type === "qr" ? dialog.device : null} />

            <DeviceTransferModal
                isOpen={dialog?.type === "transfer"}
                onClose={closeDialog}
                device={dialog?.type === "transfer" ? dialog.device : null}
                loading={transfer.isPending}
                onConfirm={(tenantId) => target && transfer.mutate({ device: target, tenantId })}
            />

            <AlertModal
                isOpen={dialog?.type === "toggle"}
                onClose={closeDialog}
                onConfirm={() => target && toggleStatus.mutate(target)}
                loading={toggleStatus.isPending}
                title={target?.status ? "¿Deshabilitar dispositivo?" : "¿Habilitar dispositivo?"}
                description={
                    target?.status
                        ? "El dispositivo será marcado como inactivo y dejará de operar."
                        : "El dispositivo será marcado como activo y volverá a operar."
                }
                confirmLabel={target?.status ? "Deshabilitar" : "Habilitar"}
            />

            <DeviceImportModal isOpen={dialog?.type === "import"} onClose={closeDialog} onSuccess={refresh} />

            <DeviceExportModal
                isOpen={dialog?.type === "export"}
                onClose={closeDialog}
                onExport={(includeAll) => exportExcel.mutate(includeAll)}
                exporting={exportExcel.isPending}
            />
        </DataPage>
    );
}
