import maplibregl from 'maplibre-gl'
import { Loader2, MapPin, Search, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

import { useMapInstance } from '@/components/map/base-map'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { GeoPoint } from '@/lib/google-maps'
import { isAddressQuery, LOCATION_MESSAGES, resolveLocationInput } from '@/lib/location-input'
import { resolveMapsLink, searchPlaces, type Place } from '@/services/maps-service'

const LOCATE_ZOOM = 17
const MARKER_COLOR = '#ef4444'

interface LocationSearchProps {
    /** Se llama cuando lo escrito se convirtió en un punto del mapa. */
    onLocate?: (point: GeoPoint) => void
    onClear?: () => void
}

/** Buscador del mapa: una dirección o lugar, un enlace de Google Maps o unas coordenadas. Vuela al lugar y lo marca. */
export function LocationSearch({ onLocate, onClear }: LocationSearchProps) {
    const map = useMapInstance()
    const [text, setText] = useState('')
    const [message, setMessage] = useState<string | null>(null)
    const [located, setLocated] = useState<GeoPoint | null>(null)
    const [suggestions, setSuggestions] = useState<Place[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!map || !located) return
        const marker = new maplibregl.Marker({ color: MARKER_COLOR }).setLngLat([located.longitude, located.latitude]).addTo(map)
        map.flyTo({ center: [located.longitude, located.latitude], zoom: LOCATE_ZOOM, duration: 700 })
        return () => {
            marker.remove()
        }
    }, [map, located])

    const locate = (point: GeoPoint) => {
        setSuggestions([])
        setLocated(point)
        onLocate?.(point)
    }

    const searchAddress = async () => {
        const center = map?.getCenter()
        try {
            const places = await searchPlaces(text, center ? { latitude: center.lat, longitude: center.lng } : undefined)
            if (places.length === 0) setMessage(LOCATION_MESSAGES.placeNotFound)
            else if (places.length === 1) locate(places[0])
            else setSuggestions(places)
        } catch {
            setMessage(LOCATION_MESSAGES.searchFailed)
        }
    }

    const submit = async (event: FormEvent) => {
        event.preventDefault()
        setLoading(true)
        setMessage(null)
        setSuggestions([])

        if (isAddressQuery(text)) {
            await searchAddress()
        } else {
            const resolution = await resolveLocationInput(text, resolveMapsLink)
            if (resolution.status === 'error') setMessage(resolution.message)
            else locate(resolution.point)
        }
        setLoading(false)
    }

    const clear = () => {
        setText('')
        setMessage(null)
        setSuggestions([])
        setLocated(null)
        onClear?.()
    }

    return (
        <div className="absolute left-1/2 top-4 z-[1000] w-[min(26rem,calc(100%-7rem))] -translate-x-1/2 space-y-1">
            <form onSubmit={submit} className="flex gap-1 rounded-md border bg-background/95 p-1 shadow-md backdrop-blur">
                <Input
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder="Dirección, enlace de Google Maps o coordenadas"
                    aria-label="Buscar ubicación"
                    className="h-9 border-0 shadow-none focus-visible:ring-0"
                />
                {(located || text) && (
                    <Button type="button" size="icon" variant="ghost" className="size-9 shrink-0" onClick={clear} aria-label="Limpiar búsqueda">
                        <X />
                    </Button>
                )}
                <Button type="submit" size="icon" className="size-9 shrink-0" disabled={loading} aria-label="Ir a la ubicación">
                    {loading ? <Loader2 className="animate-spin" /> : <Search />}
                </Button>
            </form>

            {suggestions.length > 0 && (
                <ul className="max-h-64 overflow-y-auto rounded-md border bg-background/95 p-1 shadow-md backdrop-blur">
                    {suggestions.map((place) => (
                        <li key={`${place.latitude},${place.longitude},${place.label}`}>
                            <button
                                type="button"
                                className="flex w-full items-start gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-muted"
                                onClick={() => locate(place)}
                            >
                                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <span>{place.label}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {message && <p className="rounded-md border bg-background/95 p-2 text-xs text-destructive shadow-md">{message}</p>}
        </div>
    )
}
