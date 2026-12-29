import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PackageX, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { DataPage } from "@/components/data-view/data-page";
import { EmptyState } from "@/components/data-view/empty-state";
import { useViewMode } from "@/components/data-view/use-view-mode";
import { ViewToggle } from "@/components/data-view/view-toggle";
import { Can } from "@/components/can";
import { Button } from "@/components/ui/button";
import { P } from "@/lib/permissions";
import { deviceInstallationService } from "@/services/device-installation-service";
import type { DeviceInstallation } from "@/types/installations";
import type { InstallationActions } from "./components/installation-actions";
import { InstallationCollection } from "./components/installation-collection";
import { InstallationExportMenu } from "./components/installation-export-menu";
import { InstallationHistorySheet } from "./components/installation-history-sheet";
import { InstallationToolbar } from "./components/installation-toolbar";
import { InstallDialog } from "./components/install-dialog";
import { UninstallDialog } from "./components/uninstall-dialog";
import { PAGE_SIZES, toListParams, useInstallationFilters } from "./lib/use-installation-filters";
import { useInstallationActions } from "./lib/use-installation-actions";

type Dialog = { type: "install"; vehicleId?: string } | { type: "uninstall"; installation: DeviceInstallation } | null;

export default function DeviceInstallationsPage() {
    const [filters, setFilters] = useInstallationFilters();
    const [mode, setMode] = useViewMode("installations", "lista");
    const [dialog, setDialog] = useState<Dialog>(null);
    const { install, uninstall } = useInstallationActions();

    const { data: list, isLoading, isFetching } = useQuery({
        queryKey: ["device-installations", "list", filters.q, filters.page, filters.size, filters.estado],
        queryFn: () => deviceInstallationService.listInstallations(toListParams(filters)),
        placeholderData: keepPreviousData,
    });

    useEffect(() => {
        if (!filters.instalar) return;
        setDialog({ type: "install", vehicleId: filters.instalar });
        setFilters({ instalar: null });
    }, [filters.instalar, setFilters]);

    const actions = useMemo<InstallationActions>(
        () => ({
            onHistory: (installation) => setFilters({ ver: installation.installation_id }),
            onUninstall: (installation) => setDialog({ type: "uninstall", installation }),
        }),
        [setFilters],
    );

    const opened = list?.data.find((installation) => installation.installation_id === filters.ver);
    const hasFilters = !!(filters.q || filters.estado);
    const closeDialog = () => setDialog(null);

    return (
        <DataPage
            title="Instalaciones"
            description="Qué dispositivo está en qué vehículo, y todo su historial."
            actions={
                <div className="flex items-center gap-3">
                    <ViewToggle mode={mode} onChange={setMode} />
                    <InstallationExportMenu />
                    <Can permission={P.installations.create}>
                        <Button onClick={() => setDialog({ type: "install" })}>
                            <Plus className="mr-2 h-4 w-4" /> Nueva instalación
                        </Button>
                    </Can>
                </div>
            }
        >
                <InstallationToolbar filters={filters} onChange={(changes) => setFilters(changes as Parameters<typeof setFilters>[0])} total={list?.pagination.total} />

                <InstallationCollection
                    installations={list?.data}
                    mode={mode}
                    isLoading={isLoading}
                    isFetching={isFetching}
                    actions={actions}
                    empty={
                        <EmptyState
                            icon={PackageX}
                            title={hasFilters ? "Ninguna instalación coincide" : "Todavía no hay instalaciones"}
                            description={hasFilters ? "Prueba con otra búsqueda o quita los filtros." : "Registra la primera para empezar."}
                            action={
                                hasFilters ? (
                                    <Button variant="outline" onClick={() => setFilters({ q: null, estado: null, page: 1 })}>
                                        Limpiar filtros
                                    </Button>
                                ) : (
                                    <Can permission={P.installations.create}>
                                        <Button onClick={() => setDialog({ type: "install" })}>
                                            <Plus className="mr-2 h-4 w-4" /> Nueva instalación
                                        </Button>
                                    </Can>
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

                <InstallationHistorySheet installation={opened} onClose={() => setFilters({ ver: null })} />

                <InstallDialog
                    isOpen={dialog?.type === "install"}
                    initialVehicleId={dialog?.type === "install" ? dialog.vehicleId : undefined}
                    onClose={closeDialog}
                    loading={install.isPending}
                    onConfirm={async (values) => {
                        await install.mutateAsync(values);
                        closeDialog();
                    }}
                />

                <UninstallDialog
                    installation={dialog?.type === "uninstall" ? dialog.installation : null}
                    onClose={closeDialog}
                    loading={uninstall.isPending}
                    onConfirm={async (values) => {
                        if (dialog?.type !== "uninstall") return;
                        await uninstall.mutateAsync({ id: dialog.installation.installation_id, values });
                        closeDialog();
                    }}
                />
        </DataPage>
    );
}
