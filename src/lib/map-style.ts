import type { StyleSpecification } from 'maplibre-gl';

export const LIGHT_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
export const DARK_BASE_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

export const BUILDINGS_3D_LAYER_ID = 'buildings-3d';
const BUILDINGS_MIN_ZOOM = 15;

type Rgba = { r: number; g: number; b: number; a: number };
type Hsla = { h: number; s: number; l: number; a: number };
type ColorProperty = 'background' | 'fill' | 'line' | 'text' | 'halo';

const COLOR_PATTERN = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\()/i;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function parseColor(value: string): Rgba | null {
  const text = value.trim();

  if (text.startsWith('#')) {
    let hex = text.slice(1);
    if (hex.length === 3 || hex.length === 4) hex = hex.split('').map((char) => char + char).join('');
    if (hex.length !== 6 && hex.length !== 8) return null;
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1,
    };
  }

  const match = text.match(/^(rgb|hsl)a?\(([^)]+)\)$/i);
  if (!match) return null;
  const parts = match[2].split(/[\s,/]+/).filter(Boolean).map((part) => parseFloat(part));
  if (parts.length < 3 || parts.some(Number.isNaN)) return null;
  const alpha = parts.length > 3 ? parts[3] : 1;

  if (match[1].toLowerCase() === 'rgb') {
    return { r: parts[0], g: parts[1], b: parts[2], a: alpha };
  }
  return hslToRgb({ h: parts[0], s: parts[1] / 100, l: parts[2] / 100, a: alpha });
}

function rgbToHsl({ r, g, b, a }: Rgba): Hsla {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const delta = max - min;

  if (delta === 0) return { h: 0, s: 0, l: lightness, a };

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue: number;
  if (max === red) hue = ((green - blue) / delta) % 6;
  else if (max === green) hue = (blue - red) / delta + 2;
  else hue = (red - green) / delta + 4;

  return { h: (hue * 60 + 360) % 360, s: saturation, l: lightness, a };
}

function hslToRgb({ h, s, l, a }: Hsla): Rgba {
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const x = chroma * (1 - Math.abs(((h / 60) % 2) - 1));
  const offset = l - chroma / 2;
  const sector = Math.floor(((h % 360) + 360) % 360 / 60);
  const [red, green, blue] = [
    [chroma, x, 0],
    [x, chroma, 0],
    [0, chroma, x],
    [0, x, chroma],
    [x, 0, chroma],
    [chroma, 0, x],
  ][sector];

  return {
    r: Math.round((red + offset) * 255),
    g: Math.round((green + offset) * 255),
    b: Math.round((blue + offset) * 255),
    a,
  };
}

function darkLightness(lightness: number, property: ColorProperty): number {
  switch (property) {
    case 'background':
    case 'fill':
      return 0.06 + (1 - lightness) * 0.25;
    case 'line':
      return 0.32 - 0.14 * lightness;
    case 'text':
      return 0.96 - 0.55 * lightness;
    case 'halo':
      return 0.07;
  }
}

function darkenColor(value: string, property: ColorProperty): string {
  const rgba = parseColor(value);
  if (!rgba) return value;
  const hsla = rgbToHsl(rgba);
  const { r, g, b, a } = hslToRgb({
    h: hsla.h,
    s: clamp01(hsla.s * 0.6),
    l: clamp01(darkLightness(hsla.l, property)),
    a: hsla.a,
  });
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

// Las expresiones de MapLibre anidan colores como strings dentro de arrays (interpolate, match, step).
function mapColors(value: unknown, property: ColorProperty): unknown {
  if (typeof value === 'string') return COLOR_PATTERN.test(value) ? darkenColor(value, property) : value;
  if (Array.isArray(value)) return value.map((item) => mapColors(item, property));
  return value;
}

const PAINT_COLOR_PROPERTIES: Record<string, ColorProperty> = {
  'background-color': 'background',
  'fill-color': 'fill',
  'fill-outline-color': 'line',
  'line-color': 'line',
  'text-color': 'text',
  'text-halo-color': 'halo',
  'icon-color': 'text',
  'icon-halo-color': 'halo',
};

export function darkenStyle(style: StyleSpecification): StyleSpecification {
  const layers = style.layers.map((layer) => {
    const paint = (layer as { paint?: Record<string, unknown> }).paint;
    if (!paint) return layer;

    const darkPaint: Record<string, unknown> = { ...paint };
    for (const [property, kind] of Object.entries(PAINT_COLOR_PROPERTIES)) {
      if (property in darkPaint) darkPaint[property] = mapColors(darkPaint[property], kind);
    }
    return { ...layer, paint: darkPaint } as typeof layer;
  });
  return { ...style, layers };
}

export async function loadMapStyle(isDark: boolean): Promise<StyleSpecification | string> {
  if (!isDark) return LIGHT_STYLE_URL;
  try {
    const response = await fetch(DARK_BASE_STYLE_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return darkenStyle((await response.json()) as StyleSpecification);
  } catch (error) {
    console.warn('[map] no se pudo preparar el estilo oscuro, se usa el claro:', error);
    return LIGHT_STYLE_URL;
  }
}

export function buildingsLayer(sourceId: string, isDark: boolean) {
  return {
    id: BUILDINGS_3D_LAYER_ID,
    type: 'fill-extrusion' as const,
    source: sourceId,
    'source-layer': 'building',
    minzoom: BUILDINGS_MIN_ZOOM,
    paint: {
      'fill-extrusion-color': isDark ? '#242b38' : '#d6d9df',
      'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-opacity': 0.85,
    },
  };
}

export const SATELLITE_SOURCE_ID = 'satellite-imagery'
export const SATELLITE_LAYER_ID = 'satellite-imagery'
const SATELLITE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
const SATELLITE_ATTRIBUTION = 'Imágenes © Esri, Maxar, Earthstar Geographics'

/** Activa o quita la imagen satelital debajo de los rótulos; no toca las capas propias de cada pantalla. */
export function setSatellite(map: import('maplibre-gl').Map, enabled: boolean) {
  const hasLayer = !!map.getLayer(SATELLITE_LAYER_ID)
  if (enabled && !hasLayer) {
    if (!map.getSource(SATELLITE_SOURCE_ID)) {
      map.addSource(SATELLITE_SOURCE_ID, { type: 'raster', tiles: [SATELLITE_TILES], tileSize: 256, maxzoom: 19, attribution: SATELLITE_ATTRIBUTION })
    }
    const firstLabel = map.getStyle().layers.find((layer) => layer.type === 'symbol')?.id
    map.addLayer({ id: SATELLITE_LAYER_ID, type: 'raster', source: SATELLITE_SOURCE_ID }, firstLabel)
  } else if (!enabled && hasLayer) {
    map.removeLayer(SATELLITE_LAYER_ID)
    map.removeSource(SATELLITE_SOURCE_ID)
  }
}
