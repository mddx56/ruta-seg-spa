import { Download, Route, Share2 } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { mapsRouteUrl } from '@/lib/google-maps'
import { downloadKml, routeKml } from '@/lib/kml-export'
import type { RoutePoint, TimelineEvent } from '@/types/route-history'

interface RouteShareMenuProps {
    events: TimelineEvent[]
    points: RoutePoint[]
    vehicleLabel: string
    date: string
}

/** Qué hacer con el recorrido fuera de la plataforma: verlo en Google Maps o llevarlo como KML. */
export function RouteShareMenu({ events, points, vehicleLabel, date }: RouteShareMenuProps) {
    const openInGoogleMaps = () => {
        const url = mapsRouteUrl(points)
        if (!url) {
            toast.error('El recorrido no tiene suficientes puntos.')
            return
        }
        window.open(url, '_blank', 'noopener,noreferrer')
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="sm" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Compartir recorrido</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={openInGoogleMaps}>
                    <Route className="mr-2 h-4 w-4" />
                    <span className="flex flex-col">
                        Ver en Google Maps
                        <span className="text-xs text-muted-foreground">Ruta aproximada por calles</span>
                    </span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => downloadKml(routeKml(events, vehicleLabel, date))}>
                    <Download className="mr-2 h-4 w-4" />
                    <span className="flex flex-col">
                        Descargar KML
                        <span className="text-xs text-muted-foreground">Recorrido exacto para Google Earth o My Maps</span>
                    </span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
