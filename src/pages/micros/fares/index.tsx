import { useMemo, useState } from "react";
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
    getRouteFares,
    createRouteFare,
    updateRouteFare,
    setRouteFareStatus,
} from "@/services/micro-fare-service";
import { getRoutes } from "@/services/micro-route-service";
import { RouteFare, RouteFareFormValues } from "@/types/micro";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { FareModal } from "./components/fare-modal";
import { AlertModal } from "@/components/custom/alert-modal";
import { ApiError } from "@/services/api-client";

export default function MicroFaresPage() {
    const [open, setOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selected, setSelected] = useState<RouteFare | null>(null);

    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["micro-fares"],
        queryFn: () => getRouteFares(),
    });

    const { data: routesData } = useQuery({
        queryKey: ["micro-routes", "select"],
        queryFn: () => getRoutes(),
    });

    const routeNameById = useMemo(() => {
        const map: Record<string, string> = {};
        routesData?.forEach((r) => { map[r.id] = r.name; });
        return map;
    }, [routesData]);

    const onError = (error: any) => {
        toast.error(error instanceof ApiError ? error.message : "Algo salió mal.");
    };

    const createMutation = useMutation({
        mutationFn: (data: RouteFareFormValues) => createRouteFare(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-fares"] });
            setOpen(false);
            toast.success("Tarifa creada correctamente.");
        },
        onError,
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: RouteFareFormValues }) =>
            updateRouteFare(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-fares"] });
            setOpen(false);
            setSelected(null);
            toast.success("Tarifa actualizada correctamente.");
        },
        onError,
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => setRouteFareStatus(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-fares"] });
            setDeleteOpen(false);
            setSelected(null);
            toast.success("Estado de la tarifa actualizado.");
        },
        onError,
    });

    const onEdit = (fare: RouteFare) => {
        setSelected(fare);
        setOpen(true);
    };

    const onDelete = (fare: RouteFare) => {
        setSelected(fare);
        setDeleteOpen(true);
    };

    const onSubmit = (data: RouteFareFormValues) => {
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
                        <h2 className="text-3xl font-bold tracking-tight">Tarifas por Vuelta</h2>
                        <p className="text-sm text-muted-foreground">
                            Monto que se cobra a cada micro por vuelta completada.
                        </p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button onClick={() => { setSelected(null); setOpen(true); }}>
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
                        <DataTable columns={columns(routeNameById, onEdit, onDelete)} data={data || []} />
                    )}
                </motion.div>

                <FareModal
                    isOpen={open}
                    onClose={() => { setOpen(false); setSelected(null); }}
                    onConfirm={onSubmit}
                    loading={createMutation.isPending || updateMutation.isPending}
                    initialData={selected}
                />

                <AlertModal
                    isOpen={deleteOpen}
                    onClose={() => { setDeleteOpen(false); setSelected(null); }}
                    onConfirm={() => selected && deleteMutation.mutate(selected.id)}
                    loading={deleteMutation.isPending}
                    title="¿Cambiar estado de la tarifa?"
                    description="Esta acción activa/desactiva la tarifa seleccionada."
                />
            </LayoutBody>
        </Layout>
    );
}
