import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Plus } from "lucide-react";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { Button } from "@/components/ui/button";
import {
    getVehicleTypes,
    createVehicleType,
    updateVehicleType,
    deleteVehicleType,
} from "@/services/vehicletype-service";
import { TypeVehicle, TypeVehicleFormValues } from "@/types/schemas";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { VehicleTypeModal } from "./components/vehicle-type-modal";
import { AlertModal } from "@/components/custom/alert-modal";
import { toast } from "react-hot-toast";

export default function VehicleTypesPage() {
    const [open, setOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedVehicleType, setSelectedVehicleType] = useState<TypeVehicle | null>(null);


    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["vehicleTypes"],
        queryFn: getVehicleTypes,
    });

    const createMutation = useMutation({
        mutationFn: (data: TypeVehicleFormValues) => createVehicleType(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["vehicleTypes"] });
            setOpen(false);
            toast.success("Tipo de vehículo creado correctamente.");
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Algo salió mal.");
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: TypeVehicleFormValues }) =>
            updateVehicleType(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["vehicleTypes"] });
            setOpen(false);
            setSelectedVehicleType(null);
            toast.success("Tipo de vehículo actualizado correctamente.");
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Algo salió mal.");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteVehicleType(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["vehicleTypes"] });
            setDeleteOpen(false);
            setSelectedVehicleType(null);
            toast.success("Tipo de vehículo eliminado correctamente.");
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Algo salió mal.");
        },
    });

    const onEdit = (vehicleType: TypeVehicle) => {
        setSelectedVehicleType(vehicleType);
        setOpen(true);
    };

    const onDelete = (vehicleType: TypeVehicle) => {
        setSelectedVehicleType(vehicleType);
        setDeleteOpen(true);
    };

    const onSubmit = (data: TypeVehicleFormValues) => {
        if (selectedVehicleType) {
            updateMutation.mutate({ id: selectedVehicleType.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const onDeleteConfirm = () => {
        if (selectedVehicleType) {
            deleteMutation.mutate(selectedVehicleType.id);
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
                    <h2 className="text-3xl font-bold tracking-tight">Tipos de Vehículo</h2>
                    <div className="flex items-center space-x-2">
                        <Button onClick={() => { setSelectedVehicleType(null); setOpen(true); }}>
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
                            columns={columns(onEdit, onDelete)}
                            data={data?.data || []}
                        />
                    )}
                </motion.div>

                <VehicleTypeModal
                    isOpen={open}
                    onClose={() => {
                        setOpen(false);
                        setSelectedVehicleType(null);
                    }}
                    onConfirm={onSubmit}
                    loading={createMutation.isPending || updateMutation.isPending}
                    initialData={selectedVehicleType}
                />

                <AlertModal
                    isOpen={deleteOpen}
                    onClose={() => {
                        setDeleteOpen(false);
                        setSelectedVehicleType(null);
                    }}
                    onConfirm={onDeleteConfirm}
                    loading={deleteMutation.isPending}
                />
            </LayoutBody>
        </Layout>
    );
}
