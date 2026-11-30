import maplibregl from "maplibre-gl";
import { useEffect, useRef } from "react";

import { useMapInstance } from "@/components/map/base-map";
import type { NumberedPosition } from "@/types/positions";
import { formatTime } from "../lib/format";

const SOURCE_ID = "positions-route";
const GLOW_LAYER_ID = "positions-route-glow";
const LINE_LAYER_ID = "positions-route-line";

const START_COLOR = "#22c55e";
const END_COLOR = "#111827";
const ROUTE_COLOR = "#3b82f6";
const FIT_PADDING = 60;
const FOCUS_ZOOM = 17;

const toLngLat = (position: NumberedPosition): [number, number] => [position.longitude, position.latitude];

function popupContent(position: NumberedPosition): HTMLElement {
    const container = document.createElement("div");
    container.className = "text-xs";
    const lines: Array<[string, string]> = [
        ["Punto", `#${position.order}`],
        ["Hora", formatTime(position.device_time)],
        ["Velocidad", `${position.speed} km/h`],
        ["Batería", `${position.battery}%`],
    ];
    lines.forEach(([label, value], index) => {
        if (index > 0) container.appendChild(document.createElement("br"));
        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;
        container.append(strong, document.createTextNode(value));
    });
    return container;
}

function removeRoute(map: maplibregl.Map) {
    [LINE_LAYER_ID, GLOW_LAYER_ID].forEach((id) => map.getLayer(id) && map.removeLayer(id));
    if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
}

interface PositionsRouteLayerProps {
    positions: NumberedPosition[];
    focus?: NumberedPosition;
}

export function PositionsRouteLayer({ positions, focus }: PositionsRouteLayerProps) {
    const map = useMapInstance();
    const focusMarkerRef = useRef<maplibregl.Marker | null>(null);

    useEffect(() => {
        if (!map) return;
        const frame = requestAnimationFrame(() => map.resize());
        return () => cancelAnimationFrame(frame);
    }, [map]);

    useEffect(() => {
        if (!map) return;

        const sync = () => {
            removeRoute(map);
            map.addSource(SOURCE_ID, {
                type: "geojson",
                data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: positions.map(toLngLat) } },
            });
            const layout = { "line-cap": "round", "line-join": "round" } as const;
            map.addLayer({
                id: GLOW_LAYER_ID,
                type: "line",
                source: SOURCE_ID,
                layout,
                paint: { "line-color": ROUTE_COLOR, "line-width": 12, "line-blur": 6, "line-opacity": 0.35 },
            });
            map.addLayer({
                id: LINE_LAYER_ID,
                type: "line",
                source: SOURCE_ID,
                layout,
                paint: { "line-color": ROUTE_COLOR, "line-width": 4, "line-opacity": 0.95 },
            });
        };

        if (map.isStyleLoaded()) sync();
        map.on("style.load", sync);
        return () => {
            map.off("style.load", sync);
            if (map.getStyle()) removeRoute(map);
        };
    }, [map, positions]);

    useEffect(() => {
        if (!map || positions.length === 0) return;
        const bounds = new maplibregl.LngLatBounds();
        positions.forEach((position) => bounds.extend(toLngLat(position)));
        map.fitBounds(bounds, { padding: FIT_PADDING, duration: 700, maxZoom: 17 });
    }, [map, positions]);

    useEffect(() => {
        if (!map || positions.length === 0) return;
        const first = positions[0];
        const last = positions[positions.length - 1];
        const markers = [
            new maplibregl.Marker({ color: START_COLOR }).setLngLat(toLngLat(first)).setPopup(new maplibregl.Popup({ offset: 24 }).setDOMContent(popupContent(first))),
            new maplibregl.Marker({ color: END_COLOR }).setLngLat(toLngLat(last)).setPopup(new maplibregl.Popup({ offset: 24 }).setDOMContent(popupContent(last))),
        ];
        markers.forEach((marker) => marker.addTo(map));
        return () => markers.forEach((marker) => marker.remove());
    }, [map, positions]);

    useEffect(() => {
        focusMarkerRef.current?.remove();
        focusMarkerRef.current = null;
        if (!map || !focus) return;

        const element = document.createElement("div");
        element.className = "relative h-4 w-4";
        element.innerHTML =
            '<span class="absolute inset-0 animate-ping rounded-full bg-blue-500/60"></span><span class="absolute inset-0 rounded-full border-2 border-white bg-blue-500 shadow"></span>';

        const marker = new maplibregl.Marker({ element })
            .setLngLat(toLngLat(focus))
            .setPopup(new maplibregl.Popup({ offset: 14 }).setDOMContent(popupContent(focus)))
            .addTo(map);
        marker.togglePopup();
        focusMarkerRef.current = marker;
        map.easeTo({ center: toLngLat(focus), zoom: FOCUS_ZOOM, duration: 700 });

        return () => {
            marker.remove();
            focusMarkerRef.current = null;
        };
    }, [map, focus]);

    return null;
}
