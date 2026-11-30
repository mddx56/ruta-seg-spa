import { Circle, Hexagon, MousePointer2, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { TerraDraw, TerraDrawCircleMode, TerraDrawPolygonMode, TerraDrawSelectMode, type GeoJSONStoreFeatures } from 'terra-draw'
import { TerraDrawMapLibreGLAdapter } from 'terra-draw-maplibre-gl-adapter'

import { useMapInstance } from '@/components/map/base-map'
import { Button } from '@/components/ui/button'
import { DRAW_MODE_CIRCLE, DRAW_MODE_POLYGON, shapeFromDrawFeature, type DrawnShape } from '@/lib/geofence-shape'

const SELECT_MODE = 'select'
type DrawMode = typeof DRAW_MODE_POLYGON | typeof DRAW_MODE_CIRCLE | typeof SELECT_MODE
type ShapeMode = typeof DRAW_MODE_POLYGON | typeof DRAW_MODE_CIRCLE

const GEODESIC_PROJECTION = 'globe'

const isShape = (feature: GeoJSONStoreFeatures) =>
    feature.properties.mode === DRAW_MODE_POLYGON || feature.properties.mode === DRAW_MODE_CIRCLE

function createDraw(map: ConstructorParameters<typeof TerraDrawMapLibreGLAdapter>[0]['map']) {
    return new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map }),
        modes: [
            new TerraDrawPolygonMode(),
            new TerraDrawCircleMode({ projection: GEODESIC_PROJECTION }),
            new TerraDrawSelectMode({
                flags: {
                    [DRAW_MODE_POLYGON]: {
                        feature: { draggable: true, coordinates: { midpoints: true, draggable: true, deletable: true } },
                    },
                    [DRAW_MODE_CIRCLE]: {
                        feature: { draggable: true, coordinates: { resizable: 'center-fixed' } },
                    },
                },
            }),
        ],
    })
}

interface GeofenceDrawLayerProps {
    /** Forma inicial al editar, como feature de Terra Draw (propiedad mode: polygon o circle). */
    initialFeature?: GeoJSON.Feature | null
    onChange: (shape: DrawnShape | null) => void
}

/** Control de dibujo sobre BaseMap con Terra Draw: una sola forma a la vez, polígono o círculo. */
export function GeofenceDrawLayer({ initialFeature, onChange }: GeofenceDrawLayerProps) {
    const map = useMapInstance()
    const drawRef = useRef<TerraDraw | null>(null)
    const onChangeRef = useRef(onChange)
    const [mode, setMode] = useState<DrawMode>(SELECT_MODE)

    useEffect(() => {
        onChangeRef.current = onChange
    }, [onChange])

    useEffect(() => {
        if (!map) return

        const draw = createDraw(map)
        drawRef.current = draw
        let started = false

        const currentShape = () => {
            const feature = draw.getSnapshot().find(isShape)
            return feature ? shapeFromDrawFeature(feature as GeoJSON.Feature) : null
        }

        const keepOnly = (id: string | number) => {
            const others = draw.getSnapshot().filter((feature) => isShape(feature) && feature.id !== id)
            if (others.length > 0) draw.removeFeatures(others.map((feature) => feature.id as string))
        }

        const begin = () => {
            draw.start()
            started = true

            draw.on('finish', (id, context) => {
                keepOnly(id)
                onChangeRef.current(currentShape())
                if (context.action === 'draw') {
                    draw.setMode(SELECT_MODE)
                    draw.selectFeature(id)
                    setMode(SELECT_MODE)
                }
            })

            if (initialFeature) {
                const [result] = draw.addFeatures([initialFeature as GeoJSONStoreFeatures])
                if (result?.valid) onChangeRef.current(currentShape())
            }
            draw.setMode(SELECT_MODE)
        }

        if (map.loaded()) begin()
        else map.once('load', begin)

        return () => {
            map.off('load', begin)
            drawRef.current = null
            if (!started) return
            try {
                draw.stop()
            } catch {
                // El mapa ya se destruyó al cerrar el diálogo; no queda nada que limpiar.
            }
        }
        // La forma inicial solo se carga al montar; las ediciones viajan por onChange.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map])

    const clearShapes = useCallback(() => {
        const draw = drawRef.current
        if (!draw) return
        const shapes = draw.getSnapshot().filter(isShape)
        if (shapes.length > 0) draw.removeFeatures(shapes.map((feature) => feature.id as string))
        onChangeRef.current(null)
    }, [])

    const startDrawing = useCallback(
        (next: ShapeMode) => {
            const draw = drawRef.current
            if (!draw) return
            clearShapes()
            draw.setMode(next)
            setMode(next)
        },
        [clearShapes],
    )

    const startSelecting = useCallback(() => {
        drawRef.current?.setMode(SELECT_MODE)
        setMode(SELECT_MODE)
    }, [])

    const remove = useCallback(() => {
        clearShapes()
        startSelecting()
    }, [clearShapes, startSelecting])

    return (
        <div className="absolute left-4 top-4 z-[1000] flex flex-col gap-1 rounded-md border bg-background/90 p-1 shadow-md backdrop-blur">
            <Button
                type="button"
                size="icon"
                variant={mode === SELECT_MODE ? 'default' : 'ghost'}
                onClick={startSelecting}
                aria-label="Seleccionar y editar"
                aria-pressed={mode === SELECT_MODE}
            >
                <MousePointer2 />
            </Button>
            <Button
                type="button"
                size="icon"
                variant={mode === DRAW_MODE_POLYGON ? 'default' : 'ghost'}
                onClick={() => startDrawing(DRAW_MODE_POLYGON)}
                aria-label="Dibujar polígono"
                aria-pressed={mode === DRAW_MODE_POLYGON}
            >
                <Hexagon />
            </Button>
            <Button
                type="button"
                size="icon"
                variant={mode === DRAW_MODE_CIRCLE ? 'default' : 'ghost'}
                onClick={() => startDrawing(DRAW_MODE_CIRCLE)}
                aria-label="Dibujar círculo"
                aria-pressed={mode === DRAW_MODE_CIRCLE}
            >
                <Circle />
            </Button>
            <Button
                type="button"
                size="icon"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={remove}
                aria-label="Borrar forma"
            >
                <Trash2 />
            </Button>
        </div>
    )
}
