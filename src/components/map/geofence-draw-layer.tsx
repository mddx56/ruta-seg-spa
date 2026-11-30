import type maplibregl from 'maplibre-gl'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
// @ts-expect-error el plugin de círculos no trae tipos
import { CircleMode, DirectMode, DragCircleMode, SimpleSelectMode } from 'maplibre-gl-draw-circle'
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css'
import { Circle, Hexagon, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { useMapInstance } from '@/components/map/base-map'
import { Button } from '@/components/ui/button'
import { shapeFromFeature, type DrawnShape } from '@/lib/geofence-shape'

const MAPLIBRE_CLASSES = {
    CANVAS: 'maplibregl-canvas',
    CONTROL_BASE: 'maplibregl-ctrl',
    CONTROL_PREFIX: 'maplibregl-ctrl-',
    CONTROL_GROUP: 'maplibregl-ctrl-group',
    ATTRIBUTION: 'maplibregl-ctrl-attrib',
}

const DRAW_MODES = {
    ...MapboxDraw.modes,
    draw_circle: CircleMode,
    drag_circle: DragCircleMode,
    direct_select: DirectMode,
    simple_select: SimpleSelectMode,
}

type DrawMode = 'draw_polygon' | 'draw_circle'

interface GeofenceDrawLayerProps {
    /** Forma inicial al editar, ya en formato GeoJSON (los círculos con isCircle, center y radiusInKm). */
    initialFeature?: GeoJSON.Feature | null
    onChange: (shape: DrawnShape | null) => void
}

/** Control de dibujo sobre BaseMap: una sola forma a la vez, polígono o círculo. */
export function GeofenceDrawLayer({ initialFeature, onChange }: GeofenceDrawLayerProps) {
    const map = useMapInstance()
    const drawRef = useRef<MapboxDraw | null>(null)
    const onChangeRef = useRef(onChange)
    const [mode, setMode] = useState<DrawMode | null>(null)

    useEffect(() => {
        onChangeRef.current = onChange
    }, [onChange])

    useEffect(() => {
        if (!map) return
        Object.assign(MapboxDraw.constants.classes, MAPLIBRE_CLASSES)

        const draw = new MapboxDraw({ displayControlsDefault: false, modes: DRAW_MODES, defaultMode: 'simple_select' })
        map.addControl(draw as unknown as maplibregl.IControl)
        drawRef.current = draw

        const loadInitialFeature = () => {
            if (!initialFeature) return
            draw.add(initialFeature)
            onChangeRef.current(shapeFromFeature(initialFeature))
        }
        if (map.loaded()) loadInitialFeature()
        else map.once('load', loadInitialFeature)

        const emitCurrent = () => {
            const [feature] = draw.getAll().features
            onChangeRef.current(feature ? shapeFromFeature(feature) : null)
        }
        const onCreate = (event: { features: GeoJSON.Feature[] }) => {
            const created = event.features[0]
            draw.getAll().features.forEach((feature) => {
                if (feature.id !== created.id) draw.delete(String(feature.id))
            })
            setMode(null)
            emitCurrent()
        }

        map.on('draw.create', onCreate)
        map.on('draw.update', emitCurrent)
        map.on('draw.delete', emitCurrent)

        return () => {
            map.off('load', loadInitialFeature)
            map.off('draw.create', onCreate)
            map.off('draw.update', emitCurrent)
            map.off('draw.delete', emitCurrent)
            if (map.getStyle()) map.removeControl(draw as unknown as maplibregl.IControl)
            drawRef.current = null
        }
        // La forma inicial solo se carga al montar; las ediciones viajan por onChange.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map])

    const startDrawing = useCallback((next: DrawMode) => {
        const draw = drawRef.current
        if (!draw) return
        draw.getAll().features.forEach((feature) => draw.delete(String(feature.id)))
        onChangeRef.current(null)
        if (next === 'draw_polygon') draw.changeMode('draw_polygon')
        else draw.changeMode('draw_circle')
        setMode(next)
    }, [])

    const clear = useCallback(() => {
        const draw = drawRef.current
        if (!draw) return
        draw.deleteAll()
        draw.changeMode('simple_select')
        setMode(null)
        onChangeRef.current(null)
    }, [])

    return (
        <div className="absolute left-4 top-4 z-[1000] flex flex-col gap-1 rounded-md border bg-background/90 p-1 shadow-md backdrop-blur">
            <Button
                type="button"
                size="icon"
                variant={mode === 'draw_polygon' ? 'default' : 'ghost'}
                onClick={() => startDrawing('draw_polygon')}
                aria-label="Dibujar polígono"
                aria-pressed={mode === 'draw_polygon'}
            >
                <Hexagon />
            </Button>
            <Button
                type="button"
                size="icon"
                variant={mode === 'draw_circle' ? 'default' : 'ghost'}
                onClick={() => startDrawing('draw_circle')}
                aria-label="Dibujar círculo"
                aria-pressed={mode === 'draw_circle'}
            >
                <Circle />
            </Button>
            <Button
                type="button"
                size="icon"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={clear}
                aria-label="Borrar forma"
            >
                <Trash2 />
            </Button>
        </div>
    )
}
