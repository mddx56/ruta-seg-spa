import L from "leaflet";
import { Marker, Popup } from "react-leaflet";
import type { LapStatus } from "@/types/micro";

interface LiveVehicleMarkerProps {
    vehicleId: string;
    pinNumber: string;
    latitude: number;
    longitude: number;
    speedKmh: number;
    lapNumber?: number;
    lapStatus?: LapStatus;
    color?: string;
    vehicleLabel?: string;
}

function buildIcon(pinNumber: string, color: string) {
    return L.divIcon({
        className: "micro-pin-marker",
        html: `<div style="background:${color};color:#fff;border-radius:9999px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4);">${pinNumber}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
    });
}

export function LiveVehicleMarker({
    vehicleId,
    pinNumber,
    latitude,
    longitude,
    speedKmh,
    lapNumber,
    lapStatus,
    color = "#2563eb",
    vehicleLabel,
}: LiveVehicleMarkerProps) {
    return (
        <Marker position={[latitude, longitude]} icon={buildIcon(pinNumber, color)}>
            <Popup>
                <div className="text-sm space-y-1">
                    <p className="font-semibold">{vehicleLabel || vehicleId}</p>
                    <p>Pin: #{pinNumber}</p>
                    <p>Velocidad: {speedKmh.toFixed(0)} km/h</p>
                    {lapNumber !== undefined && (
                        <p>Vuelta #{lapNumber} — {lapStatus}</p>
                    )}
                </div>
            </Popup>
        </Marker>
    );
}
