import { useRef, useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { Button } from '@/components/custom/button';
import { Plus, Minus, Route as RouteIcon, MousePointer2, Trash2 } from 'lucide-react';
import { extractLineStringLngLat } from '@/lib/geojson';

interface RouteMapEditorProps {
    initialGeometry?: string | null;
    color?: string | null;
    onChange: (geometryJson: string) => void;
}

export function RouteMapEditor({ initialGeometry, color, onChange }: RouteMapEditorProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const drawRef = useRef<MapboxDraw | null>(null);
    const [activeMode, setActiveMode] = useState<string>('simple_select');

    useEffect(() => {
        if (!mapContainerRef.current) return;

        let initialFeature: any = null;
        if (initialGeometry) {
            try {
                initialFeature = JSON.parse(initialGeometry);
            } catch {
                initialFeature = null;
            }
        }

        const firstCoord = extractLineStringLngLat(initialFeature)?.[0];

        const map = new maplibregl.Map({
            container: mapContainerRef.current,
            style: 'https://demotiles.maplibre.org/style.json',
            center: firstCoord ? [firstCoord[0], firstCoord[1]] : [-63.18117, -17.78629],
            zoom: 13,
        });

        const draw = new MapboxDraw({
            displayControlsDefault: false,
            defaultMode: 'simple_select',
        });

        map.addControl(draw as any);
        mapRef.current = map;
        drawRef.current = draw;

        function emitChange() {
            const collection = draw.getAll();
            if (!collection.features.length) {
                onChange('');
                return;
            }
            onChange(JSON.stringify(collection));
        }

        map.on('draw.create', () => {
            emitChange();
            setActiveMode('simple_select');
        });
        map.on('draw.update', () => emitChange());
        map.on('draw.delete', () => emitChange());

        if (initialFeature) {
            try {
                draw.add(initialFeature);
            } catch (e) {
                console.error('Error cargando geometría inicial de la ruta', e);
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

        if (mode === 'draw_line_string') {
            drawRef.current.changeMode('draw_line_string');
        } else if (mode === 'delete') {
            const selected = drawRef.current.getSelected();
            if (selected.features.length > 0) {
                drawRef.current.delete(selected.features.map((f) => f.id as string));
                onChange('');
            }
            setActiveMode('simple_select');
        } else {
            drawRef.current.changeMode('simple_select');
        }
    };

    return (
        <div className="h-full w-full relative">
            <div ref={mapContainerRef} className="h-full w-full" style={{ ['--route-color' as any]: color || '#2563eb' }} />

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
                <Button variant={activeMode === 'draw_line_string' ? 'default' : 'ghost'} size="icon" onClick={() => handleModeChange('draw_line_string')} title="Dibujar Trazado (doble click para terminar)">
                    <RouteIcon className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleModeChange('delete')} title="Eliminar trazado" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
