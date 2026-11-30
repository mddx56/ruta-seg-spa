import { MapPin } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { GeoPoint } from '@/lib/google-maps'
import { cn } from '@/lib/utils'
import { locationActions } from './location-actions'

interface LocationMenuProps {
    point: GeoPoint
    /** Nombre que acompaña la ubicación al compartirla, por ejemplo la placa. */
    label?: string
    /** icon: solo el ícono; button: con texto. */
    variant?: 'icon' | 'button'
    className?: string
}

/** Menú único de ubicación: abrir en Google Maps, cómo llegar, Street View, copiar y compartir. */
export function LocationMenu({ point, label, variant = 'icon', className }: LocationMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                {variant === 'icon' ? (
                    <Button type="button" variant="ghost" size="icon" className={cn('size-7 shrink-0', className)} aria-label="Ubicación en Google Maps">
                        <MapPin />
                    </Button>
                ) : (
                    <Button type="button" variant="outline" size="sm" className={cn('gap-2', className)}>
                        <MapPin />
                        Ubicación
                    </Button>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {locationActions(point, label).map((action) => (
                    <DropdownMenuItem key={action.id} onSelect={() => void action.run()}>
                        <action.icon className="mr-2 h-4 w-4" />
                        {action.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
