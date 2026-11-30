import { useQuery } from "@tanstack/react-query";
import { Car, ChevronRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyVehicles } from "@/services/vehicle-service";
import { GpsStatus, VehicleThumb, vehicleTitle } from "@/pages/vehicles/vehicles/components/vehicle-cells";

const PREVIEW_COUNT = 3;

export function ProfileVehiclesCard() {
    const { data, isLoading } = useQuery({ queryKey: ["my-vehicles"], queryFn: getMyVehicles });
    const vehicles = data?.data ?? [];

    return (
        <Card>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1.5">
                    <CardTitle>Mis vehículos</CardTitle>
                    <CardDescription>
                        {isLoading ? "Cargando…" : vehicles.length === 0 ? "Aún no registraste vehículos." : `${vehicles.length} ${vehicles.length === 1 ? "vehículo" : "vehículos"} registrados.`}
                    </CardDescription>
                </div>
                <Button size="sm" variant="outline" asChild>
                    <Link to="/my-vehicles">
                        {vehicles.length === 0 ? <Plus className="mr-2 h-4 w-4" /> : null}
                        {vehicles.length === 0 ? "Agregar" : "Ver todos"}
                        {vehicles.length > 0 && <ChevronRight className="ml-1 h-4 w-4" />}
                    </Link>
                </Button>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 2 }).map((_, index) => (
                            <Skeleton key={index} className="h-14 w-full" />
                        ))}
                    </div>
                ) : vehicles.length === 0 ? (
                    <div className="flex items-center gap-3 rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                        <Car className="h-5 w-5" /> Registra tu primer vehículo para verlo aquí.
                    </div>
                ) : (
                    <ul className="divide-y">
                        {vehicles.slice(0, PREVIEW_COUNT).map((vehicle) => (
                            <li key={vehicle.id} className="flex items-center justify-between gap-3 py-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <VehicleThumb vehicle={vehicle} />
                                    <div className="min-w-0">
                                        <p className="truncate font-bold tracking-wide">{vehicle.placa || "Sin placa"}</p>
                                        <p className="truncate text-xs text-muted-foreground">{vehicleTitle(vehicle)}</p>
                                    </div>
                                </div>
                                <GpsStatus vehicle={vehicle} className="shrink-0 text-xs" />
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
