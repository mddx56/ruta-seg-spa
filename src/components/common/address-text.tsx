import { useAddress } from '@/hooks/use-address'
import type { GeoPoint } from '@/lib/google-maps'
import { cn } from '@/lib/utils'

interface AddressTextProps {
    point: GeoPoint
    /** Dirección ya conocida (por ejemplo la que trae el historial); evita la consulta. */
    known?: string | null
    className?: string
}

/** La dirección de un punto, en letra discreta. Si no se encuentra, no ocupa espacio. */
export function AddressText({ point, known, className }: AddressTextProps) {
    const { data, isPending } = useAddress(known ? null : point)
    const text = known || data?.label

    if (!text && !isPending) return null
    return (
        <p className={cn('text-xs text-muted-foreground', className)} title={text ?? undefined}>
            {text ?? 'Buscando dirección…'}
        </p>
    )
}
