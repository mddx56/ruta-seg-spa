import { useRef, useEffect, useState } from 'react';
import maplibregl from 'maplibre-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
// @ts-ignore
import { CircleMode, DragCircleMode, DirectMode, SimpleSelectMode } from 'maplibre-gl-draw-circle';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { Button } from '@/components/custom/button';
import { Plus, Minus, Hexagon, Circle, MapPin, MousePointer2, Trash2 } from 'lucide-react';

// Define custom modes for Circle support
const modes = {
    ...MapboxDraw.modes,
    draw_circle: CircleMode,
    drag_circle: DragCircleMode,
    direct_select: DirectMode,
    simple_select: SimpleSelectMode
};

interface GeocercaMapProps {
    onCreated: (e: any) => void;
    onEdited: (e: any) => void;
    onDeleted: (e: any) => void;
    initialData?: any;
}

export function GeocercaMap({ onCreated, onEdited, onDeleted, initialData }: GeocercaMapProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const drawRef = useRef<MapboxDraw | null>(null);
    const [activeMode, setActiveMode] = useState<string>('simple_select');

    // Initialize map
    useEffect(() => {
        if (!mapContainerRef.current) return;

        // Create map instance
        const map = new maplibregl.Map({
            container: mapContainerRef.current,
            style: 'https://demotiles.maplibre.org/style.json', // Free MapLibre style
            center: [-63.18117, -17.78629],
            zoom: 13
        });

        // Initialize MapboxDraw
        const draw = new MapboxDraw({
            displayControlsDefault: false,
            modes: modes,
            defaultMode: 'simple_select'
        });

        map.addControl(draw as any);

        // Store references
        mapRef.current = map;
        drawRef.current = draw;

        // Add event listeners
        map.on('draw.create', (e) => {
            onCreated(e);
            setActiveMode('simple_select');
        });

        map.on('draw.update', (e) => {
            onEdited(e);
        });

        map.on('draw.delete', (e) => {
            onDeleted(e);
        });

        // Load initial data if provided
        if (initialData && draw) {
            try {
                let data = initialData;
                if (typeof initialData === 'string') {
                    try {
                        data = JSON.parse(initialData);
                    } catch (e) {
                        console.error("Failed to parse initialData", e);
                    }
                }
                if (data) {
                    draw.add(data);
                }
            } catch (e) {
                console.error("Error loading initial data", e);
            }
        }

        // Cleanup
        return () => {
            map.remove();
        };
    }, [onCreated, onEdited, onDeleted, initialData]);

    const handleModeChange = (mode: string) => {
        if (!drawRef.current) return;

        setActiveMode(mode);

        if (mode === 'draw_polygon') {
            drawRef.current.changeMode('draw_polygon');
        } else if (mode === 'draw_rectangle') {
            // Use polygon mode for rectangle (user draws 4 points)
            drawRef.current.changeMode('draw_polygon');
        } else if (mode === 'draw_circle') {
            drawRef.current.changeMode('draw_circle');
        } else if (mode === 'draw_point') {
            drawRef.current.changeMode('draw_point');
        } else if (mode === 'delete') {
            const selectedFeatures = drawRef.current.getSelected();
            if (selectedFeatures.features.length > 0) {
                const featureIds = selectedFeatures.features.map(f => f.id as string);
                drawRef.current.delete(featureIds);
            }
            setActiveMode('simple_select');
        } else {
            drawRef.current.changeMode('simple_select');
        }
    };

    const handleZoomIn = () => {
        if (mapRef.current) {
            mapRef.current.zoomIn();
        }
    };

    const handleZoomOut = () => {
        if (mapRef.current) {
            mapRef.current.zoomOut();
        }
    };

    return (
        <div className="h-full w-full relative">
            <div ref={mapContainerRef} className="h-full w-full" />

            {/* Zoom Controls */}
            <div className="absolute bottom-4 right-4 z-[1000] flex flex-col gap-2">
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 bg-background/90 backdrop-blur-sm shadow-md hover:bg-accent"
                    onClick={handleZoomIn}
                    title="Acercar"
                >
                    <Plus className="h-4 w-4" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 bg-background/90 backdrop-blur-sm shadow-md hover:bg-accent"
                    onClick={handleZoomOut}
                    title="Alejar"
                >
                    <Minus className="h-4 w-4" />
                </Button>
            </div>

            {/* Drawing Controls */}
            <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2 bg-background/90 p-2 rounded-md shadow-md border backdrop-blur-sm">
                <Button
                    variant={activeMode === 'simple_select' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => handleModeChange('simple_select')}
                    title="Seleccionar / Editar"
                >
                    <MousePointer2 className="h-4 w-4" />
                </Button>
                <Button
                    variant={activeMode === 'draw_polygon' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => handleModeChange('draw_polygon')}
                    title="Dibujar Polígono"
                >
                    <Hexagon className="h-4 w-4" />
                </Button>
                <Button
                    variant={activeMode === 'draw_circle' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => handleModeChange('draw_circle')}
                    title="Dibujar Círculo"
                >
                    <Circle className="h-4 w-4" />
                </Button>
                <Button
                    variant={activeMode === 'draw_point' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => handleModeChange('draw_point')}
                    title="Marcador"
                >
                    <MapPin className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleModeChange('delete')}
                    title="Eliminar seleccionado"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
