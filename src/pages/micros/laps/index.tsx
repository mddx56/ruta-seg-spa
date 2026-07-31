import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { getLaps } from "@/services/micro-lap-service";
import { getRoutes } from "@/services/micro-route-service";
import { getVehiclesSimple } from "@/services/vehicle-service";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";

const ALL = "__all__";

export default function MicroLapsPage() {
    const [routeFilter, setRouteFilter] = useState<string>(ALL);
    const [vehicleFilter, setVehicleFilter] = useState<string>(ALL);
    const [dateFilter, setDateFilter] = useState<string>("");

    const { data, isLoading } = useQuery({
        queryKey: ["micro-laps"],
        queryFn: () => getLaps(),
    });

    const { data: routesData } = useQuery({
        queryKey: ["micro-routes", "select"],
        queryFn: () => getRoutes(),
    });

    const { data: vehiclesData } = useQuery({
        queryKey: ["vehicles", "simple", "laps-page"],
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

    const filteredLaps = useMemo(() => {
        return (data || []).filter((lap) => {
            if (routeFilter !== ALL && lap.route_id !== routeFilter) return false;
            if (vehicleFilter !== ALL && lap.vehicle_id !== vehicleFilter) return false;
            if (dateFilter && !lap.started_at.startsWith(dateFilter)) return false;
            return true;
        });
    }, [data, routeFilter, vehicleFilter, dateFilter]);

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
                    <h2 className="text-3xl font-bold tracking-tight">Vueltas</h2>
                    <p className="text-sm text-muted-foreground">
                        Vueltas registradas por el motor de reglas, con su cobro asociado.
                    </p>
                </motion.div>

                <div className="flex flex-wrap items-center gap-2">
                    <Select value={routeFilter} onValueChange={setRouteFilter}>
                        <SelectTrigger className="w-[220px]">
                            <SelectValue placeholder="Filtrar por ruta" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>Todas las rutas</SelectItem>
                            {routesData?.map((r) => (
                                <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
                        <SelectTrigger className="w-[240px]">
                            <SelectValue placeholder="Filtrar por micro" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>Todos los micros</SelectItem>
                            {vehiclesData?.data?.map((v) => (
                                <SelectItem key={v.id} value={v.id}>{v.placa}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Input
                        type="date"
                        className="w-[180px]"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                    />
                </div>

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
                        <DataTable columns={columns(vehicleLabelById, routeNameById)} data={filteredLaps} />
                    )}
                </motion.div>
            </LayoutBody>
        </Layout>
    );
}
