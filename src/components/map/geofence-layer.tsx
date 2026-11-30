import maplibregl from 'maplibre-gl'
import { useEffect } from 'react'

import { useMapInstance } from '@/components/map/base-map'
import { DEFAULT_GEOFENCE_COLOR, type Geofence } from '@/types/geofence'

const SOURCE_ID = 'geofences'
const FILL_LAYER_ID = 'geofences-fill'
const LINE_LAYER_ID = 'geofences-line'
const FILL_OPACITY = 0.18
const PAUSED_OPACITY = 0.06
const FIT_PADDING = 80

export function toGeofenceCollection(geofences: Geofence[]): GeoJSON.FeatureCollection<GeoJSON.Polygon> {
    return {
        type: 'FeatureCollection',
        features: geofences
            .filter((geofence): geofence is Geofence & { geometry: GeoJSON.Polygon } => !!geofence.geometry)
            .map((geofence) => ({
                type: 'Feature',
                properties: {
                    id: geofence.id,
                    name: geofence.name,
                    color: geofence.color ?? DEFAULT_GEOFENCE_COLOR,
                    active: geofence.status,
                },
                geometry: geofence.geometry,
            })),
    }
}

export function fitToGeofence(map: maplibregl.Map, geofence: Geofence): void {
    if (!geofence.geometry) return
    const bounds = new maplibregl.LngLatBounds()
    geofence.geometry.coordinates[0].forEach((position) => bounds.extend(position as [number, number]))
    map.fitBounds(bounds, { padding: FIT_PADDING, maxZoom: 17, duration: 600 })
}

function install(map: maplibregl.Map, data: GeoJSON.FeatureCollection) {
    const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined
    if (source) {
        source.setData(data)
        return
    }
    map.addSource(SOURCE_ID, { type: 'geojson', data })
    map.addLayer({
        id: FILL_LAYER_ID,
        type: 'fill',
        source: SOURCE_ID,
        paint: {
            'fill-color': ['get', 'color'],
            'fill-opacity': ['case', ['get', 'active'], FILL_OPACITY, PAUSED_OPACITY],
        },
    })
    map.addLayer({
        id: LINE_LAYER_ID,
        type: 'line',
        source: SOURCE_ID,
        paint: {
            'line-color': ['get', 'color'],
            'line-width': 2,
            'line-dasharray': ['case', ['get', 'active'], ['literal', [1, 0]], ['literal', [2, 2]]],
        },
    })
}

interface GeofenceLayerProps {
    geofences: Geofence[]
    /** La geocerca que se está dibujando o editando: la edita el control de dibujo, no esta capa. */
    hiddenId?: string
}

/** Dibuja geocercas de solo lectura sobre BaseMap; el polígono llega ya calculado por PostGIS. */
export function GeofenceLayer({ geofences, hiddenId }: GeofenceLayerProps) {
    const map = useMapInstance()

    useEffect(() => {
        if (!map) return
        const data = toGeofenceCollection(geofences.filter((geofence) => geofence.id !== hiddenId))
        const sync = () => install(map, data)

        if (map.isStyleLoaded()) sync()
        map.on('style.load', sync)
        return () => {
            map.off('style.load', sync)
        }
    }, [map, geofences, hiddenId])

    useEffect(() => {
        if (!map) return
        return () => {
            if (!map.getStyle()) return
            if (map.getLayer(LINE_LAYER_ID)) map.removeLayer(LINE_LAYER_ID)
            if (map.getLayer(FILL_LAYER_ID)) map.removeLayer(FILL_LAYER_ID)
            if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
        }
    }, [map])

    return null
}
