import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";

import { Layout, LayoutBody } from "@/components/custom/layout";
import { getRoutes } from "@/services/micro-route-service";
import { Route } from "@/types/micro";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { RouteDetailModal } from "./components/route-detail-modal";
import { AppHeader } from "@/components/app-header";

export default function MicroRoutesPage() {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<Route | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ["micro-routes"],
        queryFn: () => getRoutes(),
    });

    const onViewDetail = (route: Route) => {
        setSelected(route);
        setOpen(true);
    };

    return (
        <Layout>
            <AppHeader />

            <LayoutBody className="space-y-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center justify-between space-y-2"
                >
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Rutas de Micros</h2>
                        <p className="text-sm text-muted-foreground">
                            Trazados, checkpoints y reglas de vuelta.
                        </p>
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
                            columns={columns(onViewDetail)}
                            data={data || []}
                            filterColumn="name"
                            filterPlaceholder="Filtrar por nombre..."
                        />
                    )}
                </motion.div>

                <RouteDetailModal
                    isOpen={open}
                    onClose={() => { setOpen(false); setSelected(null); }}
                    route={selected}
                />
            </LayoutBody>
        </Layout>
    );
}
