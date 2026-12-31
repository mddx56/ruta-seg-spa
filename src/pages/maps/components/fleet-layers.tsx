import { useEffect, useMemo, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapInstance } from '@/components/map/base-map';
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  deviceLabel,
  hasValidPosition,
  type DeviceCategory,
} from '@/lib/device-category';
import { toDeviceDto } from '@/lib/device-selection';
import { useDeviceStore } from '@/stores/device-store';
import type { CategorizedDevice } from '@/types/categorized-device';
import { glideFrame, glidingMoves, type LngLat } from '../lib/glide';

const SOURCE_ID = 'fleet-devices';
const DOT_LAYER_ID = 'fleet-dots';
const ARROW_LAYER_ID = 'fleet-arrows';
const LABEL_LAYER_ID = 'fleet-labels';
const ARROW_IMAGE_ID = 'fleet-arrow';
const HALO_LAYER_ID = 'fleet-halos';
const CLUSTER_LAYER_ID = 'fleet-clusters';
const CLUSTER_COUNT_LAYER_ID = 'fleet-cluster-count';
const LAYER_IDS = [
  CLUSTER_COUNT_LAYER_ID,
  CLUSTER_LAYER_ID,
  LABEL_LAYER_ID,
  ARROW_LAYER_ID,
  DOT_LAYER_ID,
  HALO_LAYER_ID,
];
const CLUSTER_RADIUS = 50;
const CLUSTER_MAX_ZOOM = 16;
const UNCLUSTERED: maplibregl.FilterSpecification = ['!', ['has', 'point_count']];
const ARROW_FILTER = ['all', UNCLUSTERED, ['==', ['get', 'moving'], true]] as unknown as maplibregl.FilterSpecification;
const DOT_RADIUS = 7;

const HALO_PERIOD_MS = 2000;
const GLIDE_MS = 800;
const GLIDE_FRAME_MS = 33;
// Con más vehículos moviéndose a la vez, recalcular cada cuadro cuesta más de lo que aporta.
const MAX_GLIDING = 150;
const HALO_MIN_RADIUS = 10;
const HALO_MAX_RADIUS = 30;
const HALO_MAX_OPACITY = 0.55;

const FIT_PADDING = 80;
const SIDE_PANEL_PADDING = 440;
const DESKTOP_MIN_WIDTH = 768;
const FIT_MAX_ZOOM = 17;
const LABEL_MIN_ZOOM = 13;
const MOVING_CATEGORY: DeviceCategory = 'live';
const COLOR_BY_CATEGORY: maplibregl.ExpressionSpecification = [
  'match',
  ['get', 'category'],
  ...Object.entries(CATEGORY_COLORS).flat(),
  CATEGORY_COLORS.offline,
] as unknown as maplibregl.ExpressionSpecification;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function toFleetCollection(devices: CategorizedDevice[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: devices.filter(hasValidPosition).map((device) => ({
      type: 'Feature',
      properties: {
        imei: device.imei,
        label: deviceLabel(device),
        category: device.category,
        status: CATEGORY_LABELS[device.category],
        speed: Math.round(device.speed ?? 0),
        course: device.course ?? 0,
        moving: device.category === MOVING_CATEGORY,
        fleet_id: null,
      },
      geometry: { type: 'Point', coordinates: [device.longitude, device.latitude] },
    })),
  };
}

export function fitToDevices(map: maplibregl.Map, devices: CategorizedDevice[]): boolean {
  const positioned = devices.filter(hasValidPosition);
  if (positioned.length === 0) return false;

  const bounds = new maplibregl.LngLatBounds();
  positioned.forEach((device) => bounds.extend([device.longitude, device.latitude]));
  const left = map.getContainer().clientWidth >= DESKTOP_MIN_WIDTH ? SIDE_PANEL_PADDING : FIT_PADDING;
  map.fitBounds(bounds, {
    padding: { top: FIT_PADDING, bottom: FIT_PADDING, right: FIT_PADDING, left },
    maxZoom: FIT_MAX_ZOOM,
    duration: 700,
  });
  return true;
}

function createArrowImage(): ImageData {
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.beginPath();
  context.moveTo(size / 2, 2);
  context.lineTo(size - 6, size - 6);
  context.lineTo(size / 2, size - 12);
  context.lineTo(6, size - 6);
  context.closePath();
  context.fill();
  return context.getImageData(0, 0, size, size);
}

function installLayers(map: maplibregl.Map, data: GeoJSON.FeatureCollection) {
  if (!map.hasImage(ARROW_IMAGE_ID)) map.addImage(ARROW_IMAGE_ID, createArrowImage(), { sdf: true });
  if (map.getSource(SOURCE_ID)) return;

  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data,
    cluster: true,
    clusterRadius: CLUSTER_RADIUS,
    clusterMaxZoom: CLUSTER_MAX_ZOOM,
  });
  map.addLayer({
    id: CLUSTER_LAYER_ID,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    paint: {
      'circle-radius': ['step', ['get', 'point_count'], 18, 10, 22, 50, 28],
      'circle-color': '#111827',
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 3,
    },
  });
  map.addLayer({
    id: CLUSTER_COUNT_LAYER_ID,
    type: 'symbol',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 13, 'text-font': ['Noto Sans Bold'] },
    paint: { 'text-color': '#ffffff' },
  });
  map.addLayer({
    id: HALO_LAYER_ID,
    type: 'circle',
    source: SOURCE_ID,
    filter: ARROW_FILTER,
    paint: { 'circle-radius': HALO_MIN_RADIUS, 'circle-color': COLOR_BY_CATEGORY, 'circle-opacity': 0 },
  });
  map.addLayer({
    id: DOT_LAYER_ID,
    type: 'circle',
    source: SOURCE_ID,
    filter: UNCLUSTERED,
    paint: {
      'circle-radius': DOT_RADIUS,
      'circle-color': COLOR_BY_CATEGORY,
      'circle-opacity': ['case', ['==', ['get', 'category'], 'offline'], 0.6, 1],
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 3,
    },
  });
  map.addLayer({
    id: ARROW_LAYER_ID,
    type: 'symbol',
    source: SOURCE_ID,
    filter: ARROW_FILTER,
    layout: {
      'icon-image': ARROW_IMAGE_ID,
      'icon-size': 1.2,
      'icon-offset': [0, -22],
      'icon-rotate': ['get', 'course'],
      'icon-rotation-alignment': 'map',
      'icon-allow-overlap': true,
    },
    paint: { 'icon-color': COLOR_BY_CATEGORY, 'icon-halo-color': '#ffffff', 'icon-halo-width': 1.5 },
  });
  map.addLayer({
    id: LABEL_LAYER_ID,
    type: 'symbol',
    source: SOURCE_ID,
    minzoom: LABEL_MIN_ZOOM,
    filter: UNCLUSTERED,
    layout: {
      'text-field': ['get', 'label'],
      'text-size': 12,
      'text-offset': [0, 1.6],
      'text-anchor': 'top',
      'text-font': ['Noto Sans Bold'],
    },
    paint: { 'text-color': '#111827', 'text-halo-color': '#ffffff', 'text-halo-width': 1.5 },
  });
}

function removeLayers(map: maplibregl.Map) {
  LAYER_IDS.forEach((id) => map.getLayer(id) && map.removeLayer(id));
  if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
}

interface FleetLayersProps {
  devices: CategorizedDevice[];
  selectedImei: string | null;
}

export function FleetLayers({ devices, selectedImei }: FleetLayersProps) {
  const map = useMapInstance();
  const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice);
  const devicesRef = useRef(devices);
  devicesRef.current = devices;
  const hasFittedRef = useRef(false);

  const unselected = useMemo(
    () => devices.filter((device) => device.imei !== selectedImei),
    [devices, selectedImei],
  );
  const collection = useMemo(() => toFleetCollection(unselected), [unselected]);
  const collectionRef = useRef(collection);
  collectionRef.current = collection;

  useEffect(() => {
    if (!map) return;

    // isStyleLoaded() sigue en false mientras bajan teselas: se intenta igual y styledata reintenta.
    const sync = () => {
      try {
        installLayers(map, collectionRef.current);
      } catch {
        // El estilo aún no está listo.
      }
    };
    const onClick = (event: maplibregl.MapLayerMouseEvent) => {
      const imei = event.features?.[0]?.properties?.imei as string | undefined;
      const device = devicesRef.current.find((candidate) => candidate.imei === imei);
      if (device) setSelectedDevice(toDeviceDto(device));
    };
    const onClusterClick = async (event: maplibregl.MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined;
      if (!feature || !source) return;
      const zoom = await source.getClusterExpansionZoom(feature.properties.cluster_id);
      map.easeTo({ center: (feature.geometry as GeoJSON.Point).coordinates as [number, number], zoom: zoom + 0.5 });
    };
    const showPointer = () => {
      map.getCanvas().style.cursor = 'pointer';
    };
    const hidePointer = () => {
      map.getCanvas().style.cursor = '';
    };

    sync();
    map.on('styledata', sync);
    map.on('click', DOT_LAYER_ID, onClick);
    map.on('click', CLUSTER_LAYER_ID, onClusterClick);
    [DOT_LAYER_ID, CLUSTER_LAYER_ID].forEach((layer) => {
      map.on('mouseenter', layer, showPointer);
      map.on('mouseleave', layer, hidePointer);
    });

    return () => {
      map.off('styledata', sync);
      map.off('click', DOT_LAYER_ID, onClick);
      map.off('click', CLUSTER_LAYER_ID, onClusterClick);
      [DOT_LAYER_ID, CLUSTER_LAYER_ID].forEach((layer) => {
        map.off('mouseenter', layer, showPointer);
        map.off('mouseleave', layer, hidePointer);
      });
      if (map.getStyle()) removeLayers(map);
    };
  }, [map, setSelectedDevice]);

  const drawnRef = useRef(new Map<string, LngLat>());

  useEffect(() => {
    const source = map?.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined;
    if (!source) return;

    const draw = (data: GeoJSON.FeatureCollection<GeoJSON.Point>) => {
      source.setData(data);
      drawnRef.current = new Map(data.features.map((f) => [f.properties?.imei as string, f.geometry.coordinates as LngLat]));
    };
    const moves = glidingMoves(drawnRef.current, collection);
    if (moves.size === 0 || moves.size > MAX_GLIDING || prefersReducedMotion() || document.hidden) {
      draw(collection);
      return;
    }

    const startedAt = performance.now();
    let lastDraw = 0;
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / GLIDE_MS));
      if (progress === 1 || now - lastDraw >= GLIDE_FRAME_MS) {
        lastDraw = now;
        draw(glideFrame(collection, moves, progress));
      }
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [map, collection]);

  // El halo solo anima mientras hay vehículos en movimiento; si no, el mapa queda en reposo.
  const hasMoving = collection.features.some((feature) => feature.properties?.moving);

  useEffect(() => {
    if (!map || !hasMoving || prefersReducedMotion()) return;

    let frame = requestAnimationFrame(function pulse(now) {
      if (map.getLayer(HALO_LAYER_ID)) {
        const progress = (now % HALO_PERIOD_MS) / HALO_PERIOD_MS;
        map.setPaintProperty(HALO_LAYER_ID, 'circle-radius', HALO_MIN_RADIUS + progress * (HALO_MAX_RADIUS - HALO_MIN_RADIUS));
        map.setPaintProperty(HALO_LAYER_ID, 'circle-opacity', HALO_MAX_OPACITY * (1 - progress));
      }
      frame = requestAnimationFrame(pulse);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (map.getStyle() && map.getLayer(HALO_LAYER_ID)) map.setPaintProperty(HALO_LAYER_ID, 'circle-opacity', 0);
    };
  }, [map, hasMoving]);

  useEffect(() => {
    if (!map) return;

    const tooltip = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 16,
      className: 'fleet-tooltip',
    });
    const show = (event: maplibregl.MapLayerMouseEvent) => {
      const properties = event.features?.[0]?.properties;
      if (!properties) return;
      const content = document.createElement('div');
      content.className = 'text-xs leading-tight';
      const title = document.createElement('strong');
      title.textContent = properties.label;
      const detail = document.createElement('div');
      detail.textContent = properties.moving ? `${properties.status} · ${properties.speed} km/h` : properties.status;
      content.append(title, detail);
      tooltip.setLngLat(event.lngLat).setDOMContent(content).addTo(map);
    };
    const hide = () => tooltip.remove();

    map.on('mousemove', DOT_LAYER_ID, show);
    map.on('mouseleave', DOT_LAYER_ID, hide);
    return () => {
      map.off('mousemove', DOT_LAYER_ID, show);
      map.off('mouseleave', DOT_LAYER_ID, hide);
      tooltip.remove();
    };
  }, [map]);

  useEffect(() => {
    if (!map || hasFittedRef.current || selectedImei) return;
    hasFittedRef.current = fitToDevices(map, devices);
  }, [map, devices, selectedImei]);

  return null;
}
