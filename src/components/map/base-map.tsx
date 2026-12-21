import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Box, Compass, Layers, Minus, Moon, Plus, Sun } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { MapControlButton } from '@/components/map/map-control-button';
import { Separator } from '@/components/ui/separator';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useTheme } from '@/components/theme-provider';
import { MyLocationButton } from '@/components/map/my-location-button';
import { BUILDINGS_3D_LAYER_ID, buildingsLayer, loadMapStyle, setSatellite } from '@/lib/map-style';

const MapContext = createContext<maplibregl.Map | null>(null);

export const useMapInstance = () => useContext(MapContext);

const TILTED_PITCH = 55;
const SATELLITE_STORAGE_KEY = 'map:satellite';

function readSatellitePreference(): boolean {
  try {
    return localStorage.getItem(SATELLITE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveSatellitePreference(enabled: boolean) {
  try {
    localStorage.setItem(SATELLITE_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Sin almacenamiento la preferencia solo dura la sesión.
  }
}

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
  const { setTheme } = useTheme();
  const isDark = useIsDarkTheme();
  const [isTilted, setIsTilted] = useState(() => (map?.getPitch() ?? 0) > 1);
  const [satellite, setSatelliteEnabled] = useState(readSatellitePreference);

  useEffect(() => {
    if (!map) return;
    const onPitch = () => setIsTilted(map.getPitch() > 1);
    map.on('pitchend', onPitch);
    return () => {
      map.off('pitchend', onPitch);
    };
  }, [map]);

  useEffect(() => {
    if (!map) return;
    const apply = () => setSatellite(map, satellite);
    if (map.isStyleLoaded()) apply();
    // Al cambiar de tema el estilo se reemplaza y la imagen satelital hay que volver a ponerla.
    map.on('style.load', apply);
    return () => {
      map.off('style.load', apply);
    };
  }, [map, satellite]);

  if (!map) return null;

  return (
    <TooltipProvider delayDuration={300}>
      <div
        role="group"
        aria-label="Controles del mapa"
        className="absolute bottom-8 right-4 z-[1000] flex flex-col gap-1 rounded-lg border bg-background/90 p-1 shadow-md backdrop-blur"
      >
        <MapControlButton label="Acercar" onClick={() => map.zoomIn()}>
          <Plus />
        </MapControlButton>
        <MapControlButton label="Alejar" onClick={() => map.zoomOut()}>
          <Minus />
        </MapControlButton>
        <Separator />
        <MapControlButton
          label={isTilted ? 'Vista plana' : 'Vista 3D'}
          active={isTilted}
          onClick={() => map.easeTo({ pitch: isTilted ? 0 : TILTED_PITCH, duration: 600 })}
        >
          <Box />
        </MapControlButton>
        <MapControlButton
          label={satellite ? 'Mapa de calles' : 'Vista satelital'}
          active={satellite}
          onClick={() => {
            saveSatellitePreference(!satellite);
            setSatelliteEnabled(!satellite);
          }}
        >
          <Layers />
        </MapControlButton>
        <MapControlButton label={isDark ? 'Tema claro' : 'Tema oscuro'} onClick={() => setTheme(isDark ? 'light' : 'dark')}>
          {isDark ? <Sun /> : <Moon />}
        </MapControlButton>
        <Separator />
        <MyLocationButton map={map} />
        <MapControlButton label="Orientar al norte" onClick={() => map.easeTo({ bearing: 0, duration: 600 })}>
          <Compass />
        </MapControlButton>
      </div>
    </TooltipProvider>
  );
}
