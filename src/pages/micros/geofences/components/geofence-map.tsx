import { useRef, useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
// @ts-ignore
import { CircleMode, DragCircleMode, DirectMode, SimpleSelectMode } from 'maplibre-gl-draw-circle';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { Button } from '@/components/custom/button';
import { Plus, Minus, Hexagon, Circle, MousePointer2, Trash2 } from 'lucide-react';
import type { GeofencePoint } from '@/types/micro';

const modes = {
    ...MapboxDraw.modes,
    draw_circle: CircleMode,
    drag_circle: DragCircleMode,
    direct_select: DirectMode,
    simple_select: SimpleSelectMode,
};

interface GeofenceMapProps {
    type: 'CIRCLE' | 'POLYGON';
    initialPoints?: GeofencePoint[];
    initialRadius?: number | null;
    onChange: (points: GeofencePoint[], radius?: number) => void;
}

export function GeofenceMap({ type, initialPoints, initialRadius, onChange }: GeofenceMapProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const drawRef = useRef<MapboxDraw | null>(null);
    const [activeMode, setActiveMode] = useState<string>('simple_select');

    useEffect(() => {
        if (!mapContainerRef.current) return;

        const map = new maplibregl.Map({
            container: mapContainerRef.current,
            style: 'https://demotiles.maplibre.org/style.json',
            center: initialPoints?.[0]
                ? [initialPoints[0].longitude, initialPoints[0].latitude]
                : [-63.18117, -17.78629],
            zoom: 14,
        });

        const draw = new MapboxDraw({
            displayControlsDefault: false,
            modes,
            defaultMode: 'simple_select',
        });

        map.addControl(draw as any);
        mapRef.current = map;
        drawRef.current = draw;

        function emitChange(feature: any) {
            if (!feature) return;
            if (feature.properties?.isCircle) {
                const [lng, lat] = feature.properties.center;
                const radiusMeters = (feature.properties.radiusInKm ?? 0) * 1000;
                onChange([{ latitude: lat, longitude: lng, sequence: 1 }], radiusMeters);
                return;
            }
            const ring: [number, number][] = feature.geometry.coordinates[0];
            // El último punto del anillo repite al primero (GeoJSON), se descarta.
            const points: GeofencePoint[] = ring.slice(0, -1).map(([lng, lat], idx) => ({
                latitude: lat,
                longitude: lng,
                sequence: idx + 1,
            }));
            onChange(points);
        }

        map.on('draw.create', (e) => {
            emitChange(e.features[0]);
            setActiveMode('simple_select');
        });
        map.on('draw.update', (e) => emitChange(e.features[0]));
        map.on('draw.delete', () => onChange([]));

        if (initialPoints && initialPoints.length > 0) {
            try {
                if (type === 'CIRCLE') {
                    draw.add({
                        type: 'Feature',
                        properties: {
                            isCircle: true,
                            center: [initialPoints[0].longitude, initialPoints[0].latitude],
                            radiusInKm: (initialRadius ?? 0) / 1000,
                        },
                        geometry: { type: 'Polygon', coordinates: [] },
                    } as any);
                } else {
                    const sorted = [...initialPoints].sort((a, b) => a.sequence - b.sequence);
                    const ring = sorted.map((p) => [p.longitude, p.latitude]);
                    ring.push(ring[0]);
                    draw.add({
                        type: 'Feature',
                        properties: {},
                        geometry: { type: 'Polygon', coordinates: [ring] },
                    } as any);
                }
            } catch (e) {
                console.error('Error cargando geocerca inicial', e);
            }
        }

        return () => {
            map.remove();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleModeChange = (mode: string) => {
        if (!drawRef.current) return;
        setActiveMode(mode);

        if (mode === 'draw_polygon') {
            drawRef.current.changeMode('draw_polygon');
        } else if (mode === 'draw_circle') {
            drawRef.current.changeMode('draw_circle');
        } else if (mode === 'delete') {
            const selected = drawRef.current.getSelected();
            if (selected.features.length > 0) {
                drawRef.current.delete(selected.features.map((f) => f.id as string));
                onChange([]);
            }
            setActiveMode('simple_select');
        } else {
            drawRef.current.changeMode('simple_select');
        }
    };

    return (
        <div className="h-full w-full relative">
            <div ref={mapContainerRef} className="h-full w-full" />

            <div className="absolute bottom-4 right-4 z-[1000] flex flex-col gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8 bg-background/90 backdrop-blur-sm shadow-md hover:bg-accent" onClick={() => mapRef.current?.zoomIn()} title="Acercar">
                    <Plus className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 bg-background/90 backdrop-blur-sm shadow-md hover:bg-accent" onClick={() => mapRef.current?.zoomOut()} title="Alejar">
                    <Minus className="h-4 w-4" />
                </Button>
            </div>

            <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2 bg-background/90 p-2 rounded-md shadow-md border backdrop-blur-sm">
                <Button variant={activeMode === 'simple_select' ? 'default' : 'ghost'} size="icon" onClick={() => handleModeChange('simple_select')} title="Seleccionar / Editar">
                    <MousePointer2 className="h-4 w-4" />
                </Button>
                {type === 'POLYGON' && (
                    <Button variant={activeMode === 'draw_polygon' ? 'default' : 'ghost'} size="icon" onClick={() => handleModeChange('draw_polygon')} title="Dibujar Polígono">
                        <Hexagon className="h-4 w-4" />
                    </Button>
                )}
                {type === 'CIRCLE' && (
                    <Button variant={activeMode === 'draw_circle' ? 'default' : 'ghost'} size="icon" onClick={() => handleModeChange('draw_circle')} title="Dibujar Círculo">
                        <Circle className="h-4 w-4" />
                    </Button>
                )}
                <Button variant="ghost" size="icon" onClick={() => handleModeChange('delete')} title="Eliminar seleccionado" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
