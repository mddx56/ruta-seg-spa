import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Plus, UserPlus } from "lucide-react";
import { toast } from "react-hot-toast";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { Button } from "@/components/ui/button";
import {
    getVehicleRoutes,
    createVehicleRoute,
    updateVehicleRoute,
    setVehicleRouteStatus,
} from "@/services/micro-vehicle-route-service";
import { getRoutes } from "@/services/micro-route-service";
import { getVehiclesSimple } from "@/services/vehicle-service";
import { VehicleRoute, VehicleRouteFormValues } from "@/types/micro";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { AssignmentModal } from "./components/assignment-modal";
import { RegisterMicroModal } from "./components/register-micro-modal";
import { AlertModal } from "@/components/custom/alert-modal";
import { ApiError } from "@/services/api-client";

export default function MicroAssignmentsPage() {
    const [open, setOpen] = useState(false);
    const [registerOpen, setRegisterOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selected, setSelected] = useState<VehicleRoute | null>(null);

    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["micro-vehicle-routes"],
        queryFn: () => getVehicleRoutes(),
    });

    const { data: routesData } = useQuery({
        queryKey: ["micro-routes", "select"],
        queryFn: () => getRoutes(),
    });

    const { data: vehiclesData } = useQuery({
        queryKey: ["vehicles", "simple", "assignments-page"],
        queryFn: () => getVehiclesSimple(),
    });

    const routeNameById = useMemo(() => {
        const map: Record<string, string> = {};
        routesData?.forEach((r) => { map[r.id] = r.name; });
        return map;
    }, [routesData]);

    const vehicleLabelById = useMemo(() => {
        const map: Record<string, string> = {};
        vehiclesData?.data?.forEach((v) => { map[v.id] = `${v.placa} — ${v.make_name} ${v.model_name}`; });
        return map;
    }, [vehiclesData]);

    const onError = (error: any) => {
        toast.error(error instanceof ApiError ? error.message : "Algo salió mal.");
    };

    const createMutation = useMutation({
        mutationFn: (data: VehicleRouteFormValues) => createVehicleRoute(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-vehicle-routes"] });
            setOpen(false);
            toast.success("Micro asignado correctamente.");
        },
        onError,
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: VehicleRouteFormValues }) =>
            updateVehicleRoute(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-vehicle-routes"] });
            setOpen(false);
            setSelected(null);
            toast.success("Asignación actualizada correctamente.");
        },
        onError,
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => setVehicleRouteStatus(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-vehicle-routes"] });
            setDeleteOpen(false);
            setSelected(null);
            toast.success("Estado de la asignación actualizado.");
        },
        onError,
    });

    const onEdit = (assignment: VehicleRoute) => {
        setSelected(assignment);
        setOpen(true);
    };

    const onDelete = (assignment: VehicleRoute) => {
        setSelected(assignment);
        setDeleteOpen(true);
    };

    const onSubmit = (data: VehicleRouteFormValues) => {
        if (selected) {
            updateMutation.mutate({ id: selected.id, data });
        } else {
            createMutation.mutate(data);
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
                        <h2 className="text-3xl font-bold tracking-tight">Asignaciones de Micros</h2>
                        <p className="text-sm text-muted-foreground">
                            Micros asignados a cada ruta con su número de pin.
                        </p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button variant="outline" onClick={() => setRegisterOpen(true)}>
                            <UserPlus className="mr-2 h-4 w-4" /> Registrar Micro
                        </Button>
                        <Button onClick={() => { setSelected(null); setOpen(true); }}>
                            <Plus className="mr-2 h-4 w-4" /> Asignar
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
                            columns={columns(vehicleLabelById, routeNameById, onEdit, onDelete)}
                            data={data || []}
                        />
                    )}
                </motion.div>

                <AssignmentModal
                    isOpen={open}
                    onClose={() => { setOpen(false); setSelected(null); }}
                    onConfirm={onSubmit}
                    loading={createMutation.isPending || updateMutation.isPending}
                    initialData={selected}
                />

                <RegisterMicroModal
                    isOpen={registerOpen}
                    onClose={() => setRegisterOpen(false)}
                />

                <AlertModal
                    isOpen={deleteOpen}
                    onClose={() => { setDeleteOpen(false); setSelected(null); }}
                    onConfirm={() => selected && deleteMutation.mutate(selected.id)}
                    loading={deleteMutation.isPending}
                    title="¿Cambiar estado de la asignación?"
                    description="Esta acción activa/desactiva la asignación seleccionada."
                />
            </LayoutBody>
        </Layout>
    );
}
