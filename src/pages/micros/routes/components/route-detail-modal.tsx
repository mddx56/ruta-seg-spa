import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import { Clock, Gauge } from "lucide-react";
import { Modal } from "@/components/custom/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Route } from "@/types/micro";
import { parseRouteLineSegments } from "@/lib/geojson";

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface RouteDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    route: Route | null;
}

function FitRoute({ latlngs }: { latlngs: [number, number][] }) {
    const map = useMap();
    useEffect(() => {
        if (latlngs.length > 0) {
            map.fitBounds(L.latLngBounds(latlngs), { padding: [30, 30] });
        }
    }, [latlngs, map]);
    return null;
}

export function RouteDetailModal({ isOpen, onClose, route }: RouteDetailModalProps) {
    const segments = useMemo(() => parseRouteLineSegments(route?.geometry), [route]);
    const allPoints = useMemo(() => segments.flat(), [segments]);

    if (!route) return null;

    return (
        <Modal
            title="Detalle de Ruta"
            description="Información de solo lectura, esta ruta no se puede editar aquí."
            isOpen={isOpen}
            onClose={onClose}
            className="sm:max-w-5xl"
        >
            <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <span
                            className="h-4 w-4 rounded-full border flex-shrink-0"
                            style={{ backgroundColor: route.map_color || "#2563eb" }}
                        />
                        <div>
                            <p className="font-semibold text-lg leading-none">{route.name}</p>
                            {route.description && (
                                <p className="text-sm text-muted-foreground mt-1">{route.description}</p>
                            )}
                        </div>
                    </div>
                    <Badge variant={route.status ? "default" : "secondary"}>
                        {route.status ? "Activa" : "Inactiva"}
                    </Badge>
                </div>

                <div>
                    <p className="text-sm font-medium mb-2">Trazado de la Ruta</p>
                    <div className="relative h-[320px] w-full rounded-md border overflow-hidden">
                        <MapContainer center={[-17.78629, -63.18117]} zoom={13} style={{ height: "100%", width: "100%" }}>
                            <TileLayer
                                attribution="&copy; OpenStreetMap contributors"
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            {segments.map((segment, i) => (
                                <Polyline key={i} positions={segment} color={route.map_color || "#2563eb"} weight={4} />
                            ))}
                            {route.stops.map((stop) => (
                                <Marker key={stop.id} position={[stop.latitude, stop.longitude]} />
                            ))}
                            {allPoints.length > 0 && <FitRoute latlngs={allPoints} />}
                        </MapContainer>

                        {/* Tarjeta flotante con los datos de la ruta, superpuesta al mapa */}
                        <div className="absolute z-[1000] top-2 left-2 rounded-xl border border-muted/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-xl px-3 py-2 flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <div className="p-1 rounded-lg bg-primary/10">
                                    <Clock className="h-3.5 w-3.5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-[10px] leading-none mb-0.5">Vuelta permitida</p>
                                    <p className="font-semibold text-xs leading-none">
                                        {route.allowed_lap_duration_seconds ?? "-"} <span className="text-[10px] text-muted-foreground font-normal">s</span>
                                    </p>
                                </div>
                            </div>
                            <div className="w-px self-stretch bg-muted" />
                            <div className="flex items-center gap-1.5">
                                <div className="p-1 rounded-lg bg-primary/10">
                                    <Gauge className="h-3.5 w-3.5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-[10px] leading-none mb-0.5">Velocidad máxima</p>
                                    <p className="font-semibold text-xs leading-none">
                                        {route.max_speed_kmh ?? "-"} <span className="text-[10px] text-muted-foreground font-normal">km/h</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    {allPoints.length === 0 && (
                        <p className="text-sm text-muted-foreground mt-1">Esta ruta no tiene trazado definido.</p>
                    )}
                </div>

                <div>
                    <p className="text-sm font-medium mb-2">Paradas ({route.stops.length})</p>
                    {route.stops.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Sin paradas registradas.</p>
                    ) : (
                        <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                            {[...route.stops]
                                .sort((a, b) => a.sequence - b.sequence)
                                .map((stop) => (
                                    <div key={stop.id} className="flex items-center justify-between text-sm rounded-md border px-3 py-1.5">
                                        <span>
                                            <span className="text-muted-foreground mr-2">#{stop.sequence}</span>
                                            {stop.name}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {stop.latitude.toFixed(5)}, {stop.longitude.toFixed(5)}
                                        </span>
                                    </div>
                                ))}
                        </div>
                    )}
                </div>

                <div className="pt-1 flex items-center justify-end w-full">
                    <Button variant="outline" onClick={onClose} type="button">
                        Cerrar
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
