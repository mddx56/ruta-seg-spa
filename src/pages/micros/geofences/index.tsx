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
    getGeofences,
    createGeofence,
    updateGeofence,
    setGeofenceStatus,
} from "@/services/micro-geofence-service";
import { Geofence, GeofenceFormValues } from "@/types/micro";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { GeofenceModal } from "./components/geofence-modal";
import { AlertModal } from "@/components/custom/alert-modal";
import { ApiError } from "@/services/api-client";

export default function MicroGeofencesPage() {
    const [open, setOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selected, setSelected] = useState<Geofence | null>(null);

    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["micro-geofences"],
        queryFn: () => getGeofences(),
    });

    const onError = (error: any) => {
        toast.error(error instanceof ApiError ? error.message : "Algo salió mal.");
    };

    const createMutation = useMutation({
        mutationFn: (data: GeofenceFormValues) => createGeofence(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-geofences"] });
            setOpen(false);
            toast.success("Geocerca creada correctamente.");
        },
        onError,
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: GeofenceFormValues }) =>
            updateGeofence(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-geofences"] });
            setOpen(false);
            setSelected(null);
            toast.success("Geocerca actualizada correctamente.");
        },
        onError,
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => setGeofenceStatus(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-geofences"] });
            setDeleteOpen(false);
            setSelected(null);
            toast.success("Estado de geocerca actualizado.");
        },
        onError,
    });

    const onEdit = (geofence: Geofence) => {
        setSelected(geofence);
        setOpen(true);
    };

    const onDelete = (geofence: Geofence) => {
        setSelected(geofence);
        setDeleteOpen(true);
    };

    const onSubmit = (data: GeofenceFormValues) => {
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
                        <h2 className="text-3xl font-bold tracking-tight">Geocercas de Rutas</h2>
                        <p className="text-sm text-muted-foreground">
                            Checkpoints usados para contar vueltas de los micros.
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
                        <DataTable
                            columns={columns(onEdit, onDelete)}
                            data={data || []}
                            filterColumn="name"
                            filterPlaceholder="Filtrar por nombre..."
                        />
                    )}
                </motion.div>

                <GeofenceModal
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
                    title="¿Cambiar estado de la geocerca?"
                    description="Esta acción activa/desactiva la geocerca seleccionada."
                />
            </LayoutBody>
        </Layout>
    );
}
