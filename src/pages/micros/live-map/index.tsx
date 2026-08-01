import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Polyline, TileLayer, useMap } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import { useQuery } from "@tanstack/react-query";
import { Route as RouteIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { LayoutHeader } from "@/components/custom/layout";
import ThemeSwitch from "@/components/theme-switch";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import topNav from "@/data/top-nav";

import { getRoutes, getRouteLive } from "@/services/micro-route-service";
import { getVehicleRoutes } from "@/services/micro-vehicle-route-service";
import { getVehiclesSimple } from "@/services/vehicle-service";
import { useMicroLiveMap } from "@/hooks/use-micro-live-map";
import { useMicroAdminAlerts } from "@/hooks/use-micro-admin-alerts";
import { useMicroRealtimeStore } from "@/stores/micro-realtime-store";
import type { MicroPositionEvent } from "@/types/micro";
import { LiveVehicleMarker } from "./components/live-vehicle-marker";
import useLocalStorage from "@/hooks/use-local-storage";
import { parseRouteLineSegments } from "@/lib/geojson";

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const DEFAULT_ROUTE_NAME_HINT = "18"; // Piloto: Línea 18
const MUTED_ROUTE_COLOR = "#64748b"; // slate-500, menos llamativo que el azul por defecto

function FitRoute({ latlngs }: { latlngs: [number, number][] | null }) {
    const map = useMap();
    useEffect(() => {
        if (latlngs && latlngs.length > 0) {
            map.fitBounds(L.latLngBounds(latlngs), { padding: [40, 40] });
        }
    }, [latlngs, map]);
    return null;
}

export default function MicroLiveMapPage() {
    const navigate = useNavigate();
    const [enRuta, setEnRuta] = useLocalStorage<boolean>({ key: "micros-en-ruta-filter", defaultValue: false });
    const [selectedRouteId, setSelectedRouteId] = useLocalStorage<string>({ key: "micros-live-map-route-id", defaultValue: "" });

    const { data: routesData } = useQuery({
        queryKey: ["micro-routes"],
        queryFn: () => getRoutes(),
    });

    const activeRoutes = useMemo(() => (routesData || []).filter((r) => r.active), [routesData]);

    // Por defecto seleccionamos la ruta piloto (Línea 18) si existe, si no la primera activa.
    useEffect(() => {
        if (selectedRouteId || activeRoutes.length === 0) return;
        const pilot = activeRoutes.find((r) => r.name.includes(DEFAULT_ROUTE_NAME_HINT));
        setSelectedRouteId((pilot || activeRoutes[0]).id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeRoutes]);

    const selectedRoute = useMemo(
        () => activeRoutes.find((r) => r.id === selectedRouteId) || null,
        [activeRoutes, selectedRouteId]
    );

    const selectedRouteSegments = useMemo(
        () => parseRouteLineSegments(selectedRoute?.geometry),
        [selectedRoute]
    );
    // Todos los puntos de la ruta seleccionada (puede tener varios segmentos/anillos) para centrar el mapa
    const selectedRoutePoints = useMemo(() => selectedRouteSegments.flat(), [selectedRouteSegments]);

    // Trazados de TODAS las rutas activas (la seleccionada se resalta, el resto se dibuja tenue).
    // Una misma ruta puede tener varios segmentos de línea en su geometry (ej. dos anillos).
    const allRouteTraces = useMemo(
        () =>
            activeRoutes
                .map((route) => ({ route, segments: parseRouteLineSegments(route.geometry) }))
                .filter((r) => r.segments.length > 0),
        [activeRoutes]
    );

    // Alertas en tiempo real (multas / vueltas) — hub principal del módulo
    useMicroAdminAlerts();
    // WS público de posiciones, acotado a la ruta seleccionada
    useMicroLiveMap(selectedRouteId || undefined);
    const livePositions = useMicroRealtimeStore((state) => state.all);

    const { data: vehicleRoutesData } = useQuery({
        queryKey: ["micro-vehicle-routes"],
        queryFn: () => getVehicleRoutes(),
        enabled: !enRuta,
    });

    const { data: vehiclesData } = useQuery({
        queryKey: ["vehicles", "simple", "live-map-page"],
        queryFn: () => getVehiclesSimple(),
    });

    const vehicleLabelById = useMemo(() => {
        const map: Record<string, string> = {};
        vehiclesData?.data?.forEach((v) => { map[v.id] = `${v.placa} — ${v.make_name} ${v.model_name}`; });
        return map;
    }, [vehiclesData]);

    // Snapshot inicial vía REST de la ruta seleccionada (solo cuando el filtro "En Ruta" está activo)
    const { data: routeLiveData } = useQuery({
        queryKey: ["micro-route-live", selectedRouteId],
        queryFn: () => getRouteLive(selectedRouteId),
        enabled: enRuta && !!selectedRouteId,
        refetchInterval: 15000,
    });

    const restPositions: MicroPositionEvent[] = useMemo(() => {
        if (!enRuta || !selectedRouteId) return [];
        return (routeLiveData || []).map((v) => ({
            vehicle_id: v.vehicle_id,
            route_id: selectedRouteId,
            pin_number: v.pin_number,
            latitude: v.latitude,
            longitude: v.longitude,
            speed_kmh: v.speed_kmh,
            lap_number: v.lap_number,
            lap_status: v.lap_status,
            event_time: v.last_update_at,
        }));
    }, [enRuta, selectedRouteId, routeLiveData]);

    // WS (más fresco) tiene prioridad sobre el snapshot REST
    const positionsToRender: MicroPositionEvent[] = useMemo(() => {
        if (!enRuta) return [];
        const map: Record<string, MicroPositionEvent> = {};
        restPositions.forEach((p) => { map[p.vehicle_id] = p; });
        livePositions.forEach((p) => { map[p.vehicle_id] = p; });
        return Object.values(map);
    }, [enRuta, restPositions, livePositions]);

    return (
        <div className="h-screen w-full flex flex-col relative">
            <LayoutHeader className="z-[2000] relative isolate bg-background border-b flex-shrink-0">
                <TopNav links={topNav} />
                <div className="ml-auto flex items-center space-x-4">
                    <Select value={selectedRouteId || undefined} onValueChange={setSelectedRouteId}>
                        <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Seleccionar ruta a trazar" />
                        </SelectTrigger>
                        <SelectContent>
                            {activeRoutes.map((r) => (
                                <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <div className="flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            En Ruta
                        </span>
                        <Switch checked={enRuta} onCheckedChange={setEnRuta} />
                    </div>
                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>

            <div className="flex-1 w-full relative flex">
                <Card className="absolute z-[1002] top-4 left-4 bottom-4 w-[300px] bg-background/95 backdrop-blur shadow-xl border-muted/40 hidden md:flex flex-col">
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                            <span
                                className="h-3 w-3 rounded-full border flex-shrink-0"
                                style={{ backgroundColor: selectedRoute?.map_color || MUTED_ROUTE_COLOR }}
                            />
                            {selectedRoute?.name || "Seleccione una ruta"}
                        </CardTitle>
                        {selectedRoute && selectedRoutePoints.length === 0 && (
                            <div className="pt-2 space-y-2">
                                <p className="text-xs text-amber-600 dark:text-amber-400">
                                    Esta ruta todavía no tiene un trazado dibujado.
                                </p>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => navigate("/micros/routes")}
                                >
                                    <RouteIcon className="mr-2 h-4 w-4" /> Trazar Ruta
                                </Button>
                            </div>
                        )}
                    </CardHeader>
                    <CardContent className="p-2 flex-1 overflow-y-auto space-y-1">
                        {enRuta ? (
                            positionsToRender.length === 0 ? (
                                <p className="text-xs text-muted-foreground p-2">Ningún micro con posición reciente en esta ruta.</p>
                            ) : (
                                positionsToRender.map((p) => (
                                    <div key={p.vehicle_id} className="flex items-center justify-between rounded-md border p-2 text-xs">
                                        <div className="flex flex-col">
                                            <span className="font-medium">{vehicleLabelById[p.vehicle_id] || p.vehicle_id}</span>
                                            <span className="text-muted-foreground">{p.speed_kmh.toFixed(0)} km/h</span>
                                        </div>
                                        <Badge variant="outline">#{p.pin_number}</Badge>
                                    </div>
                                ))
                            )
                        ) : (
                            (vehicleRoutesData || [])
                                .filter((vr) => !selectedRouteId || vr.route_id === selectedRouteId)
                                .map((vr) => (
                                    <div key={vr.id} className="flex items-center justify-between rounded-md border p-2 text-xs">
                                        <div className="flex flex-col">
                                            <span className="font-medium">{vehicleLabelById[vr.vehicle_id] || vr.vehicle_id}</span>
                                        </div>
                                        <Badge variant="outline">#{vr.pin_number}</Badge>
                                    </div>
                                ))
                        )}
                    </CardContent>
                </Card>

                <MapContainer
                    center={[-17.78629, -63.18117]}
                    zoom={13}
                    style={{ height: "100%", width: "100%" }}
                >
                    <TileLayer
                        attribution='&copy; OpenStreetMap contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {allRouteTraces.map(({ route, segments }) => {
                        const isSelected = route.id === selectedRouteId;
                        return segments.map((segment, segmentIdx) => (
                            <Polyline
                                key={`${route.id}-${segmentIdx}`}
                                positions={segment}
                                pathOptions={{
                                    color: route.map_color || MUTED_ROUTE_COLOR,
                                    weight: isSelected ? 3 : 2,
                                    opacity: isSelected ? 0.85 : 0.4,
                                }}
                            />
                        ));
                    })}

                    {selectedRoutePoints.length > 0 && <FitRoute latlngs={selectedRoutePoints} />}

                    {enRuta && positionsToRender.map((p) => (
                        <LiveVehicleMarker
                            key={p.vehicle_id}
                            vehicleId={p.vehicle_id}
                            pinNumber={p.pin_number}
                            latitude={p.latitude}
                            longitude={p.longitude}
                            speedKmh={p.speed_kmh}
                            lapNumber={p.lap_number}
                            lapStatus={p.lap_status}
                            color={selectedRoute?.map_color || undefined}
                            vehicleLabel={vehicleLabelById[p.vehicle_id]}
                        />
                    ))}
                </MapContainer>
            </div>
        </div>
    );
}
