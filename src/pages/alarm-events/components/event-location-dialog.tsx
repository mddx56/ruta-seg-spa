import maplibregl from 'maplibre-gl'
import { useEffect } from 'react'

import { FormDialog } from '@/components/custom/form-dialog'
import { BaseMap, MapControls, useMapInstance } from '@/components/map/base-map'
import type { AlarmEvent } from '@/types/alarm-events'

const LOCATION_ZOOM = 16

function EventMarker({ event }: { event: AlarmEvent }) {
    const map = useMapInstance()

    useEffect(() => {
        if (!map) return
        const marker = new maplibregl.Marker({ color: '#ef4444' }).setLngLat([event.longitude, event.latitude]).addTo(map)
        map.jumpTo({ center: [event.longitude, event.latitude], zoom: LOCATION_ZOOM })
        return () => {
            marker.remove()
        }
    }, [map, event])

    return null
}

interface EventLocationDialogProps {
    event: AlarmEvent | null
    onClose: () => void
}

export function EventLocationDialog({ event, onClose }: EventLocationDialogProps) {
    return (
        <FormDialog
            title={event ? `${event.type_name} · ${event.placa || event.imei}` : 'Ubicación'}
            description="Dónde estaba el vehículo cuando ocurrió el evento."
            isOpen={!!event}
            onClose={onClose}
            size="lg"
            flush
        >
            <div className="h-[60vh] w-full">
                {event && (
                    <BaseMap center={[event.longitude, event.latitude]} zoom={LOCATION_ZOOM} className="h-full w-full">
                        <EventMarker event={event} />
                        <MapControls />
                    </BaseMap>
                )}
            </div>
        </FormDialog>
    )
}
