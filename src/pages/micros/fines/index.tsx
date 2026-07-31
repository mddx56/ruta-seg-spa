import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "react-hot-toast";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { getFines, voidFine } from "@/services/micro-fine-service";
import { getVehiclesSimple } from "@/services/vehicle-service";
import { Fine } from "@/types/micro";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { AlertModal } from "@/components/custom/alert-modal";
import { ApiError } from "@/services/api-client";

export default function MicroFinesPage() {
    const [voidOpen, setVoidOpen] = useState(false);
    const [selected, setSelected] = useState<Fine | null>(null);

    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["micro-fines"],
        queryFn: () => getFines(),
    });

    const { data: vehiclesData } = useQuery({
        queryKey: ["vehicles", "simple", "fines-page"],
        queryFn: () => getVehiclesSimple(),
    });

    const vehicleLabelById = useMemo(() => {
        const map: Record<string, string> = {};
        vehiclesData?.data?.forEach((v) => { map[v.id] = `${v.placa} — ${v.make_name} ${v.model_name}`; });
        return map;
    }, [vehiclesData]);

    const voidMutation = useMutation({
        mutationFn: (id: string) => voidFine(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-fines"] });
            setVoidOpen(false);
            setSelected(null);
            toast.success("Multa anulada correctamente.");
        },
        onError: (error: any) => {
            toast.error(error instanceof ApiError ? error.message : "Algo salió mal.");
        },
    });

    const onVoid = (fine: Fine) => {
        setSelected(fine);
        setVoidOpen(true);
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
                    className="space-y-2"
                >
                    <h2 className="text-3xl font-bold tracking-tight">Multas</h2>
                    <p className="text-sm text-muted-foreground">
                        Infracciones detectadas por el motor de reglas (adelantamiento, parada prolongada, tiempo de vuelta, exceso de velocidad).
                    </p>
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
                        <DataTable columns={columns(vehicleLabelById, onVoid)} data={data || []} />
                    )}
                </motion.div>

                <AlertModal
                    isOpen={voidOpen}
                    onClose={() => { setVoidOpen(false); setSelected(null); }}
                    onConfirm={() => selected && voidMutation.mutate(selected.id)}
                    loading={voidMutation.isPending}
                    title="¿Anular esta multa?"
                    description="Esta acción no se puede deshacer."
                    confirmLabel="Anular"
                />
            </LayoutBody>
        </Layout>
    );
}
