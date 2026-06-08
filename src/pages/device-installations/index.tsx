import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { PaginationState } from "@tanstack/react-table";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { Button } from "@/components/ui/button";
import { deviceInstallationService } from "@/services/device-installation-service";
import { DeviceInstallation, DeviceInstallationFormValues, DeviceUninstallFormValues } from "@/types/schemas";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { InstallationModal } from "./components/installation-modal";
import { UninstallModal } from "./components/uninstall-modal";
import { toast } from "react-hot-toast";

export default function DeviceInstallationsPage() {
    const [installOpen, setInstallOpen] = useState(false);
    const [uninstallOpen, setUninstallOpen] = useState(false);
    const [selectedInstallation, setSelectedInstallation] = useState<DeviceInstallation | null>(null);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });


    const queryClient = useQueryClient();

    const { data } = useQuery({
        queryKey: ["device-installations", pagination.pageIndex, pagination.pageSize],
        queryFn: () =>
            deviceInstallationService.getInstallations(pagination.pageIndex + 1, pagination.pageSize),
    });

    const createMutation = useMutation({
        mutationFn: (data: DeviceInstallationFormValues) => deviceInstallationService.createInstallation(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["device-installations"] });
            queryClient.invalidateQueries({ queryKey: ["vehicles-simple"] });
            queryClient.invalidateQueries({ queryKey: ["devices-simple"] });
            setInstallOpen(false);
            toast.success("Instalación creada exitosamente.");
        },
        onError: (error: any) => {
            const errorMessage = error?.response?.data?.error || error?.response?.data?.message || "Algo salió mal.";
            toast.error(errorMessage);
        },
    });

    const uninstallMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: DeviceUninstallFormValues }) =>
            deviceInstallationService.uninstallDevice(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["device-installations"] });
            queryClient.invalidateQueries({ queryKey: ["vehicles-simple"] });
            queryClient.invalidateQueries({ queryKey: ["devices-simple"] });
            setUninstallOpen(false);
            setSelectedInstallation(null);
            toast.success("Dispositivo desinstalado exitosamente.");
        },
        onError: (error: any) => {
            const errorMessage = error?.response?.data?.error || error?.response?.data?.message || "Algo salió mal.";
            toast.error(errorMessage);
        },
    });

    const onUninstall = (installation: DeviceInstallation) => {
        setSelectedInstallation(installation);
        setUninstallOpen(true);
    };

    const onInstallSubmit = (data: DeviceInstallationFormValues) => {
        createMutation.mutate(data);
    };

    const onUninstallConfirm = (data: DeviceUninstallFormValues) => {
        if (selectedInstallation) {
            uninstallMutation.mutate({ id: selectedInstallation.installation_id, data });
        }
    };

    return (
        <Layout>
            <LayoutHeader>
                <TopNav links={topNav} />
                <div className="ml-auto flex items-center space-x-4">
                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>

            <LayoutBody className="space-y-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center justify-between space-y-2"
                >
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Instalaciones de Dispositivos</h2>
                        <p className="text-muted-foreground">
                            Gestiona las instalaciones de dispositivos en vehículos.
                        </p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button onClick={() => setInstallOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" /> Agregar
                        </Button>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="h-full flex-1 flex-col space-y-8 md:flex"
                >
                    <DataTable
                        columns={columns(onUninstall)}
                        data={data?.data || []}
                        pageCount={data?.pagination?.max_page || 0}
                        pagination={pagination}
                        onPaginationChange={setPagination}
                    />
                </motion.div>

                <InstallationModal
                    isOpen={installOpen}
                    onClose={() => setInstallOpen(false)}
                    onConfirm={onInstallSubmit}
                    loading={createMutation.isPending}
                />

                <UninstallModal
                    isOpen={uninstallOpen}
                    onClose={() => {
                        setUninstallOpen(false);
                        setSelectedInstallation(null);
                    }}
                    onConfirm={onUninstallConfirm}
                    loading={uninstallMutation.isPending}
                    imei={selectedInstallation?.imei}
                />
            </LayoutBody>
        </Layout>
    );
}
