import maplibregl from 'maplibre-gl';
import { format } from 'date-fns';
import { useEffect, useRef } from 'react';
import { useMapInstance } from '@/components/map/base-map';
import type { RoutePoint } from '@/types/route-history';

const ROUTE_SOURCE_ID = 'history-routes';
const STOPS_SOURCE_ID = 'history-stops';
const ROUTE_GLOW_LAYER_ID = 'history-route-glow';
const ROUTE_LINE_LAYER_ID = 'history-route-line';
const STOPS_LAYER_ID = 'history-stops-layer';

const START_COLOR = '#22c55e';
const END_COLOR = '#111827';
const CURRENT_COLOR = '#3b82f6';
const FIT_PADDING = 60;

export interface HistorySegment {
  positions: [number, number][];
  color: string;
}

export interface HistoryStop {
  latitude: number;
  longitude: number;
  start_time: string;
  end_time: string;
  duration: string;
}

interface HistoryMapLayersProps {
  segments: HistorySegment[];
  stops: HistoryStop[];
  currentPoint?: RoutePoint;
  followCamera: boolean;
  startLabel?: string;
}

function toLngLat([latitude, longitude]: [number, number]): [number, number] {
  return [longitude, latitude];
}

function popupContent(lines: Array<[string, string]>): HTMLElement {
  const container = document.createElement('div');
  container.className = 'text-xs';
  lines.forEach(([label, value], index) => {
    if (index > 0) container.appendChild(document.createElement('br'));
    const strong = document.createElement('strong');
    strong.textContent = label;
    container.appendChild(strong);
    container.appendChild(document.createTextNode(` ${value}`));
  });
  return container;
}

function removeLayers(map: maplibregl.Map) {
  [STOPS_LAYER_ID, ROUTE_LINE_LAYER_ID, ROUTE_GLOW_LAYER_ID].forEach((id) => {
    if (map.getLayer(id)) map.removeLayer(id);
  });
  [STOPS_SOURCE_ID, ROUTE_SOURCE_ID].forEach((id) => {
    if (map.getSource(id)) map.removeSource(id);
  });
}

export function HistoryMapLayers({ segments, stops, currentPoint, followCamera, startLabel }: HistoryMapLayersProps) {
  const map = useMapInstance();
  const currentMarkerRef = useRef<maplibregl.Marker | null>(null);
  const lastFittedCountRef = useRef(0);

  useEffect(() => {
    if (!map) return;

    const routes: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: segments
        .filter((segment) => segment.positions.length > 1)
        .map((segment) => ({
          type: 'Feature',
          properties: { color: segment.color },
          geometry: { type: 'LineString', coordinates: segment.positions.map(toLngLat) },
        })),
    };

    const stopPoints: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: stops.map((stop) => ({
        type: 'Feature',
        properties: { start: stop.start_time, end: stop.end_time, duration: stop.duration },
        geometry: { type: 'Point', coordinates: [stop.longitude, stop.latitude] },
      })),
    };

    const sync = () => {
      removeLayers(map);
      map.addSource(ROUTE_SOURCE_ID, { type: 'geojson', data: routes });
      map.addSource(STOPS_SOURCE_ID, { type: 'geojson', data: stopPoints });
      map.addLayer({
        id: ROUTE_GLOW_LAYER_ID,
        type: 'line',
        source: ROUTE_SOURCE_ID,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': 12, 'line-blur': 6, 'line-opacity': 0.35 },
      });
      map.addLayer({
        id: ROUTE_LINE_LAYER_ID,
        type: 'line',
        source: ROUTE_SOURCE_ID,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': 4, 'line-opacity': 0.95 },
      });
      map.addLayer({
        id: STOPS_LAYER_ID,
        type: 'circle',
        source: STOPS_SOURCE_ID,
        paint: {
          'circle-radius': 6,
          'circle-color': '#ef4444',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.5,
        },
      });
    };

    const onStopClick = (event: maplibregl.MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature) return;
      const properties = feature.properties as { start: string; end: string; duration: string };
      new maplibregl.Popup({ closeButton: true })
        .setLngLat(event.lngLat)
        .setDOMContent(
          popupContent([
            ['Parada', ''],
            ['Inicio:', format(new Date(properties.start), 'HH:mm:ss')],
            ['Fin:', format(new Date(properties.end), 'HH:mm:ss')],
            ['Duración:', properties.duration],
          ]),
        )
        .addTo(map);
    };
    const showPointer = () => {
      map.getCanvas().style.cursor = 'pointer';
    };
    const hidePointer = () => {
      map.getCanvas().style.cursor = '';
    };

    if (map.isStyleLoaded()) sync();
    map.on('style.load', sync);
    map.on('click', STOPS_LAYER_ID, onStopClick);
    map.on('mouseenter', STOPS_LAYER_ID, showPointer);
    map.on('mouseleave', STOPS_LAYER_ID, hidePointer);

    return () => {
      map.off('style.load', sync);
      map.off('click', STOPS_LAYER_ID, onStopClick);
      map.off('mouseenter', STOPS_LAYER_ID, showPointer);
      map.off('mouseleave', STOPS_LAYER_ID, hidePointer);
      if (map.getStyle()) removeLayers(map);
    };
  }, [map, segments, stops]);

  useEffect(() => {
    if (!map) return;

    const allPositions = segments.flatMap((segment) => segment.positions);
    if (allPositions.length === 0 || allPositions.length === lastFittedCountRef.current) return;

    const bounds = new maplibregl.LngLatBounds();
    allPositions.forEach((position) => bounds.extend(toLngLat(position)));
    map.fitBounds(bounds, { padding: FIT_PADDING, duration: 700, maxZoom: 17 });
    lastFittedCountRef.current = allPositions.length;
  }, [map, segments]);

  useEffect(() => {
    if (!map) return;

    const first = segments.find((segment) => segment.positions.length > 0)?.positions[0];
    const lastSegment = [...segments].reverse().find((segment) => segment.positions.length > 0);
    const last = lastSegment?.positions[lastSegment.positions.length - 1];

    const markers: maplibregl.Marker[] = [];
    if (first) {
      markers.push(
        new maplibregl.Marker({ color: START_COLOR })
          .setLngLat(toLngLat(first))
          .setPopup(new maplibregl.Popup({ offset: 24 }).setDOMContent(popupContent([['Inicio:', startLabel ?? '']])))
          .addTo(map),
      );
    }
    if (last) {
      markers.push(
        new maplibregl.Marker({ color: END_COLOR })
          .setLngLat(toLngLat(last))
          .setPopup(new maplibregl.Popup({ offset: 24 }).setDOMContent(popupContent([['Fin del recorrido', '']])))
          .addTo(map),
      );
    }
    return () => markers.forEach((marker) => marker.remove());
  }, [map, segments, startLabel]);

  useEffect(() => {
    if (!map) return;

    if (!currentPoint) {
      currentMarkerRef.current?.remove();
      currentMarkerRef.current = null;
      return;
    }

    const position: [number, number] = [currentPoint.longitude, currentPoint.latitude];
    const popup = new maplibregl.Popup({ offset: 14 }).setDOMContent(
      popupContent([
        ['Hora:', format(new Date(currentPoint.timestamp), 'HH:mm:ss')],
        ['Velocidad:', `${currentPoint.speed} km/h`],
        ['Bat:', `${currentPoint.battery_level}%`],
      ]),
    );

    if (!currentMarkerRef.current) {
      const element = document.createElement('div');
      element.style.cssText = `background:${CURRENT_COLOR};width:16px;height:16px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 6px rgba(0,0,0,.5);`;
      currentMarkerRef.current = new maplibregl.Marker({ element }).setLngLat(position).setPopup(popup).addTo(map);
    } else {
      currentMarkerRef.current.setLngLat(position).setPopup(popup);
    }

    if (followCamera) map.easeTo({ center: position, duration: 500 });
  }, [map, currentPoint, followCamera]);

  useEffect(
    () => () => {
      currentMarkerRef.current?.remove();
      currentMarkerRef.current = null;
    },
    [],
  );

  return null;
}
