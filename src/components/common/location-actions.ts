import { Copy, ExternalLink, Eye, MessageCircle, Navigation, type LucideIcon } from 'lucide-react'
import { toast } from 'react-hot-toast'

import type { RowMenuItem } from '@/components/data-view/row-menu'
import {
    formatCoordinates,
    mapsDirectionsUrl,
    mapsPlaceUrl,
    mapsStreetViewUrl,
    whatsappShareUrl,
    type GeoPoint,
} from '@/lib/google-maps'

export interface LocationAction {
    id: 'open' | 'directions' | 'street-view' | 'copy' | 'whatsapp'
    label: string
    icon: LucideIcon
    run: () => void | Promise<void>
}

const openExternal = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
}

async function copyCoordinates(point: GeoPoint) {
    try {
        await navigator.clipboard.writeText(formatCoordinates(point))
        toast.success('Coordenadas copiadas.')
    } catch {
        toast.error('No pudimos copiar al portapapeles.')
    }
}

/** Fuente única de lo que se puede hacer con una ubicación; la usan el menú desplegable y los menús de fila. */
export function locationActions(point: GeoPoint, label?: string): LocationAction[] {
    return [
        { id: 'open', label: 'Abrir en Google Maps', icon: ExternalLink, run: () => openExternal(mapsPlaceUrl(point)) },
        { id: 'directions', label: 'Cómo llegar', icon: Navigation, run: () => openExternal(mapsDirectionsUrl(point)) },
        { id: 'street-view', label: 'Ver en Street View', icon: Eye, run: () => openExternal(mapsStreetViewUrl(point)) },
        { id: 'copy', label: 'Copiar coordenadas', icon: Copy, run: () => copyCoordinates(point) },
        { id: 'whatsapp', label: 'Compartir por WhatsApp', icon: MessageCircle, run: () => openExternal(whatsappShareUrl(point, label)) },
    ]
}

/** Las mismas acciones, con la forma que espera RowMenu. */
export function locationMenuItems(point: GeoPoint | null, label?: string): RowMenuItem[] {
    if (!point) return []
    return locationActions(point, label).map((action, index) => ({
        label: action.label,
        icon: action.icon,
        onSelect: () => {
            void action.run()
        },
        separated: index === 0,
    }))
}
