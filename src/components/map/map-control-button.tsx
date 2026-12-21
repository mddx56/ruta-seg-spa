import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface MapControlButtonProps {
    label: string
    onClick: () => void
    /** Cuando se indica, el botón es un interruptor y se resalta al estar activo. */
    active?: boolean
    disabled?: boolean
    children: ReactNode
}

/** Botón de icono de los controles del mapa, con su nombre en un tooltip. */
export function MapControlButton({ label, onClick, active, disabled, children }: MapControlButtonProps) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant={active ? 'secondary' : 'ghost'}
                    size='icon'
                    className='size-9 [&_svg]:size-4'
                    aria-label={label}
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={onClick}
                >
                    {children}
                </Button>
            </TooltipTrigger>
            <TooltipContent side='left'>{label}</TooltipContent>
        </Tooltip>
    )
}
