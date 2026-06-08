import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { toast } from "react-hot-toast";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { Button } from "@/components/ui/button";
import {
    getVehicles,
    createVehicle,
    updateVehicle,
    deleteVehicle,
} from "@/services/vehicle-service";
import { Vehicle, VehicleFormValues } from "@/types/vehicles";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { VehicleModal } from "./components/vehicle-modal";
import { AlertModal } from "@/components/custom/alert-modal";
import { VehicleQrModal } from "./components/vehicle-qr-modal";

export default function VehiclesPage() {
    const [open, setOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
    const [qrOpen, setQrOpen] = useState(false);


    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["vehicles"],
        queryFn: () => getVehicles({
            page: 1,
            limit: 1000,
            includes: 'User,Model,Model.Make,Installations,Installations.Device,Installations.Device.GroupDevices,Installations.Device.GroupDevices.Group',
            order: 'desc',
            sort: 'created_at'
        }),
    });

    const createMutation = useMutation({
        mutationFn: (data: VehicleFormValues) => createVehicle(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["vehicles"] });
            setOpen(false);
            toast.success("Vehículo creado correctamente.");
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.error || error?.response?.data?.message || "Algo salió mal.");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: VehicleFormValues }) =>
            updateVehicle(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["vehicles"] });
            setOpen(false);
            setSelectedVehicle(null);
            toast.success("Vehículo actualizado correctamente.");
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.error || error?.response?.data?.message || "Algo salió mal.");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteVehicle(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["vehicles"] });
            setDeleteOpen(false);
            setSelectedVehicle(null);
            toast.success("Vehículo eliminado correctamente.");
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.error || error?.response?.data?.message || "Algo salió mal.");
        },
    });

    const onEdit = (vehicle: Vehicle) => {
        setSelectedVehicle(vehicle);
        setOpen(true);
    };

    const onDelete = (vehicle: Vehicle) => {
        setSelectedVehicle(vehicle);
        setDeleteOpen(true);
    };

    const onShowQr = (vehicle: Vehicle) => {
        setSelectedVehicle(vehicle);
        setQrOpen(true);
    };

    const onSubmit = (data: VehicleFormValues) => {
        if (selectedVehicle) {
            updateMutation.mutate({ id: selectedVehicle.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const onDeleteConfirm = () => {
        if (selectedVehicle) {
            deleteMutation.mutate(selectedVehicle.id);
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
                    <h2 className="text-3xl font-bold tracking-tight">Vehículos</h2>
                    <div className="flex items-center space-x-2">
                        <Button onClick={() => { setSelectedVehicle(null); setOpen(true); }}>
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
                    {isLoading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                    ) : (
                        <DataTable
                            columns={columns(onEdit, onDelete, onShowQr)}
                            data={data?.data || []}
                        />
                    )}
                </motion.div>

                <VehicleModal
                    isOpen={open}
                    onClose={() => {
                        setOpen(false);
                        setSelectedVehicle(null);
                    }}
                    onConfirm={onSubmit}
                    loading={createMutation.isPending || updateMutation.isPending}
                    initialData={selectedVehicle}
                />

                <AlertModal
                    isOpen={deleteOpen}
                    onClose={() => {
                        setDeleteOpen(false);
                        setSelectedVehicle(null);
                    }}
                    onConfirm={onDeleteConfirm}
                    loading={deleteMutation.isPending}
                />

                <VehicleQrModal
                    isOpen={qrOpen}
                    onClose={() => {
                        setQrOpen(false);
                        setSelectedVehicle(null);
                    }}
                    vehicle={selectedVehicle}
                />
            </LayoutBody>
        </Layout>
    );
}
