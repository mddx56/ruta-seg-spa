import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Box, Compass, Minus, Plus } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/components/theme-provider';
import { BUILDINGS_3D_LAYER_ID, buildingsLayer, loadMapStyle } from '@/lib/map-style';

const MapContext = createContext<maplibregl.Map | null>(null);

export const useMapInstance = () => useContext(MapContext);

const TILTED_PITCH = 55;

function useIsDarkTheme(): boolean {
  const { theme } = useTheme();
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemPrefersDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return theme === 'dark' || (theme === 'system' && systemPrefersDark);
}

function addBuildings(map: maplibregl.Map, isDark: boolean) {
  const style = map.getStyle();
  if (!style || map.getLayer(BUILDINGS_3D_LAYER_ID)) return;
  if (style.layers.some((layer) => layer.type === 'fill-extrusion')) return;

  const vectorSource = Object.entries(style.sources).find(([, source]) => source.type === 'vector');
  if (!vectorSource) return;

  const firstSymbolId = style.layers.find((layer) => layer.type === 'symbol')?.id;
  map.addLayer(buildingsLayer(vectorSource[0], isDark) as maplibregl.LayerSpecification, firstSymbolId);
}

interface BaseMapProps {
  center: [number, number];
  zoom?: number;
  pitch?: number;
  className?: string;
  children?: ReactNode;
}

export function BaseMap({ center, zoom = 13, pitch = 0, className, children }: BaseMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<maplibregl.Map | null>(null);
  const isDark = useIsDarkTheme();
  const isDarkRef = useRef(isDark);
  const styleIsDarkRef = useRef(isDark);

  useEffect(() => {
    let cancelled = false;
    let instance: maplibregl.Map | null = null;

    loadMapStyle(isDarkRef.current).then((style) => {
      if (cancelled || !containerRef.current) return;
      instance = new maplibregl.Map({
        container: containerRef.current,
        style,
        center,
        zoom,
        pitch,
        maxPitch: 75,
        attributionControl: { compact: true },
      });
      instance.on('style.load', () => instance && addBuildings(instance, styleIsDarkRef.current));
      setMap(instance);
    });

    return () => {
      cancelled = true;
      instance?.remove();
      setMap(null);
    };
    // El mapa se crea una vez; centro, zoom e inclinación iniciales no se reaplican.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    isDarkRef.current = isDark;
    if (!map || styleIsDarkRef.current === isDark) return;

    let cancelled = false;
    loadMapStyle(isDark).then((style) => {
      if (cancelled) return;
      styleIsDarkRef.current = isDark;
      map.setStyle(style);
    });
    return () => {
      cancelled = true;
    };
  }, [isDark, map]);

  return (
    <div className={`relative ${className ?? ''}`}>
      <div ref={containerRef} className="h-full w-full" />
      {map && <MapContext.Provider value={map}>{children}</MapContext.Provider>}
    </div>
  );
}

export function MapControls() {
  const map = useMapInstance();
  const [isTilted, setIsTilted] = useState(() => (map?.getPitch() ?? 0) > 1);

  useEffect(() => {
    if (!map) return;
    const onPitch = () => setIsTilted(map.getPitch() > 1);
    map.on('pitchend', onPitch);
    return () => {
      map.off('pitchend', onPitch);
    };
  }, [map]);

  if (!map) return null;

  const buttonClass = 'h-10 w-10 rounded-full shadow-md bg-background/90 backdrop-blur hover:bg-background';

  return (
    <div className="absolute bottom-8 right-4 z-[1000] flex flex-col gap-2">
      <Button variant="secondary" size="icon" className={buttonClass} onClick={() => map.zoomIn()} aria-label="Acercar">
        <Plus className="h-5 w-5" />
      </Button>
      <Button variant="secondary" size="icon" className={buttonClass} onClick={() => map.zoomOut()} aria-label="Alejar">
        <Minus className="h-5 w-5" />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        className={buttonClass}
        onClick={() => map.easeTo({ pitch: isTilted ? 0 : TILTED_PITCH, duration: 600 })}
        aria-label={isTilted ? 'Vista plana' : 'Vista 3D'}
      >
        <Box className="h-5 w-5" />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        className={buttonClass}
        onClick={() => map.easeTo({ bearing: 0, duration: 600 })}
        aria-label="Orientar al norte"
      >
        <Compass className="h-5 w-5" />
      </Button>
    </div>
  );
}
