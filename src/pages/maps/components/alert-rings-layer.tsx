import type maplibregl from 'maplibre-gl'
import { useEffect, useMemo, useRef } from 'react'

import { useMapInstance } from '@/components/map/base-map'
import { ALARM_LEVELS, LEVEL_COLORS } from '@/lib/alarm-level'
import type { AlarmEvent } from '@/types/alarm-events'
import type { CategorizedDevice } from '@/types/categorized-device'
import { toRingCollection } from '../lib/alert-rings'

const SOURCE_ID = 'fleet-alert-rings'
const LAYER_ID = 'fleet-alert-rings-layer'
const RING_RADIUS = 17
const RING_WIDTH = 3

const COLOR_BY_LEVEL = [
    'match',
    ['get', 'level'],
    ...ALARM_LEVELS.flatMap((level) => [level, LEVEL_COLORS[level]]),
    LEVEL_COLORS.info,
] as unknown as maplibregl.ExpressionSpecification

function install(map: maplibregl.Map, data: GeoJSON.FeatureCollection) {
    if (map.getSource(SOURCE_ID)) return
    map.addSource(SOURCE_ID, { type: 'geojson', data })
    map.addLayer({
        id: LAYER_ID,
        type: 'circle',
        source: SOURCE_ID,
        paint: {
            'circle-radius': RING_RADIUS,
            'circle-color': COLOR_BY_LEVEL,
            'circle-opacity': 0.12,
            'circle-stroke-color': COLOR_BY_LEVEL,
            'circle-stroke-width': RING_WIDTH,
        },
    })
}

/** Anillo de color alrededor de los vehículos con alertas pendientes. */
export function AlertRingsLayer({ events, devices }: { events: AlarmEvent[]; devices: CategorizedDevice[] }) {
    const map = useMapInstance()
    const collection = useMemo(() => toRingCollection(events, devices), [events, devices])
    const collectionRef = useRef(collection)
    collectionRef.current = collection

    useEffect(() => {
        if (!map) return

        const sync = () => install(map, collectionRef.current)
        if (map.isStyleLoaded()) sync()
        map.on('style.load', sync)

        return () => {
            map.off('style.load', sync)
            if (!map.getStyle()) return
            if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID)
            if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
        }
    }, [map])

    useEffect(() => {
        const source = map?.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined
        source?.setData(collection)
    }, [map, collection])

    return null
}
