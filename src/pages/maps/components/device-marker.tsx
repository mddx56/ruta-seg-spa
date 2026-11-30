import maplibregl from 'maplibre-gl';
import { useEffect, useRef } from 'react';
import { useMapInstance } from '@/components/map/base-map';
import { CATEGORY_COLORS } from '@/lib/device-category';
import type { CategorizedDevice } from '@/types/categorized-device';

const GLIDE_MS = 1000;
const FOCUS_ZOOM = 15;

function createMarkerElement(): HTMLDivElement {
  const element = document.createElement('div');
  element.className = 'device-marker';
  element.innerHTML =
    '<span class="device-marker__pulse"></span>' +
    '<span class="device-marker__arrow"></span>' +
    '<span class="device-marker__dot"></span>';
  return element;
}

function paintMarker(element: HTMLDivElement, device: CategorizedDevice) {
  element.style.setProperty('--device-color', CATEGORY_COLORS[device.category]);
  element.classList.toggle('device-marker--live', device.category === 'live');
  element.classList.toggle('device-marker--offline', device.category === 'offline');

  const arrow = element.querySelector<HTMLElement>('.device-marker__arrow');
  if (arrow) {
    arrow.style.transform = `rotate(${device.course}deg)`;
    arrow.style.display = device.category === 'live' || device.speed > 5 ? 'block' : 'none';
  }
}

interface DeviceMarkerProps {
  device: CategorizedDevice;
}

export function DeviceMarker({ device }: DeviceMarkerProps) {
  const map = useMapInstance();
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const elementRef = useRef<HTMLDivElement | null>(null);
  const positionRef = useRef<[number, number]>([device.longitude, device.latitude]);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!map) return;

    const element = createMarkerElement();
    elementRef.current = element;
    paintMarker(element, device);

    const marker = new maplibregl.Marker({ element, rotationAlignment: 'map', pitchAlignment: 'map' })
      .setLngLat(positionRef.current)
      .addTo(map);
    markerRef.current = marker;

    map.flyTo({ center: positionRef.current, zoom: Math.max(map.getZoom(), FOCUS_ZOOM) });

    return () => {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      marker.remove();
      markerRef.current = null;
    };
    // El marcador se crea una vez por dispositivo; los cambios posteriores se aplican en los efectos de abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  useEffect(() => {
    if (elementRef.current) paintMarker(elementRef.current, device);
  }, [device.category, device.course, device.speed]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!map || !marker) return;

    const from = positionRef.current;
    const to: [number, number] = [device.longitude, device.latitude];
    if (from[0] === to[0] && from[1] === to[1]) return;

    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
    const startedAt = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / GLIDE_MS);
      const current: [number, number] = [
        from[0] + (to[0] - from[0]) * progress,
        from[1] + (to[1] - from[1]) * progress,
      ];
      marker.setLngLat(current);
      positionRef.current = current;
      animationRef.current = progress < 1 ? requestAnimationFrame(step) : null;
    };
    animationRef.current = requestAnimationFrame(step);

    map.easeTo({ center: to, duration: GLIDE_MS, easing: (t) => t });
  }, [map, device.latitude, device.longitude]);

  return null;
}
