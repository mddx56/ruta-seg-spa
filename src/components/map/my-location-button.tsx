import maplibregl from 'maplibre-gl'
import { Crosshair, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-hot-toast'

import { Button } from '@/components/ui/button'

const MY_LOCATION_ZOOM = 16
const MARKER_COLOR = '#2563eb'
const LOCATION_TIMEOUT_MS = 10_000

const FAILURE_MESSAGES: Record<number, string> = {
    1: 'Permite el acceso a tu ubicación en el navegador para usar esta opción.',
    2: 'No pudimos determinar tu ubicación.',
    3: 'Tu ubicación tardó demasiado en responder. Intenta de nuevo.',
}

interface MyLocationButtonProps {
    map: maplibregl.Map
    className?: string
}

/** Lleva el mapa a donde está el usuario y lo marca. */
export function MyLocationButton({ map, className }: MyLocationButtonProps) {
    const marker = useRef<maplibregl.Marker | null>(null)
    const [loading, setLoading] = useState(false)

    useEffect(
        () => () => {
            marker.current?.remove()
        },
        [],
    )

    const locate = () => {
        if (!navigator.geolocation) {
            toast.error('Tu navegador no permite obtener la ubicación.')
            return
        }
        setLoading(true)
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setLoading(false)
                const center: [number, number] = [coords.longitude, coords.latitude]
                marker.current?.remove()
                marker.current = new maplibregl.Marker({ color: MARKER_COLOR }).setLngLat(center).addTo(map)
                map.flyTo({ center, zoom: MY_LOCATION_ZOOM, duration: 700 })
            },
            (error) => {
                setLoading(false)
                toast.error(FAILURE_MESSAGES[error.code] ?? FAILURE_MESSAGES[2])
            },
            { enableHighAccuracy: true, timeout: LOCATION_TIMEOUT_MS },
        )
    }

    return (
        <Button variant="secondary" size="icon" className={className} onClick={locate} disabled={loading} aria-label="Mi ubicación">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Crosshair className="h-5 w-5" />}
        </Button>
    )
}
