import maplibregl from 'maplibre-gl'
import { useEffect } from 'react'

import { AddressText } from '@/components/common/address-text'
import { LocationMenu } from '@/components/common/location-menu'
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
                        <div className="absolute right-4 top-4 z-[1000]">
                            <LocationMenu
                                point={{ latitude: event.latitude, longitude: event.longitude }}
                                label={event.placa || event.imei}
                                variant="button"
                                className="bg-background/90 shadow-md"
                            />
                        </div>
                        <div className="absolute bottom-8 left-4 z-[1000] max-w-[60%] rounded-md border bg-background/90 px-3 py-2 shadow-md backdrop-blur empty:hidden">
                            <AddressText point={{ latitude: event.latitude, longitude: event.longitude }} />
                        </div>
                        <MapControls />
                    </BaseMap>
                )}
            </div>
        </FormDialog>
    )
}
