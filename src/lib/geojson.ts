// Acepta Feature, FeatureCollection o Geometry cruda (LineString/MultiLineString)
// porque el backend puede devolver cualquiera de esas formas en `geometry`, y una
// misma ruta puede tener varios segmentos/features de línea (ej. dos anillos).
export function extractAllLineStringsLngLat(geojson: any): [number, number][][] {
    if (!geojson) return [];

    if (geojson.type === 'FeatureCollection') {
        return (geojson.features || []).flatMap((feature: any) => extractAllLineStringsLngLat(feature));
    }

    if (geojson.type === 'Feature') {
        return extractAllLineStringsLngLat(geojson.geometry);
    }

    if (geojson.type === 'GeometryCollection') {
        return (geojson.geometries || []).flatMap((geometry: any) => extractAllLineStringsLngLat(geometry));
    }

    if (geojson.type === 'LineString') {
        return geojson.coordinates?.length ? [geojson.coordinates] : [];
    }

    if (geojson.type === 'MultiLineString') {
        return (geojson.coordinates || []).filter((line: unknown[]) => line?.length);
    }

    return [];
}

// Compat: solo el primer segmento (usado donde una única línea es suficiente, ej. centrar el mapa).
export function extractLineStringLngLat(geojson: any): [number, number][] | null {
    return extractAllLineStringsLngLat(geojson)[0] ?? null;
}

export function parseRouteLineSegments(geometry?: string | null): [number, number][][] {
    if (!geometry) return [];
    try {
        const parsed = JSON.parse(geometry);
        return extractAllLineStringsLngLat(parsed).map((line) => line.map(([lng, lat]) => [lat, lng]));
    } catch {
        return [];
    }
}

export function parseRouteLatLngs(geometry?: string | null): [number, number][] | null {
    return parseRouteLineSegments(geometry)[0] ?? null;
}
