import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface FlyoutRowProps {
    icon: LucideIcon
    label: string
    /** Resumen a la derecha, por ejemplo "2/5". */
    summary?: string
    collapsed: boolean
    /** Contenido del panel que se abre al lado del menú. */
    children: ReactNode
    contentClassName?: string
}

/** Fila del menú que abre un panel lateral; colapsada es un botón de icono con tooltip. */
export function FlyoutRow({ icon: Icon, label, summary, collapsed, children, contentClassName }: FlyoutRowProps) {
    return (
        <Popover>
            {collapsed ? (
                <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                        <PopoverTrigger asChild>
                            <Button variant='ghost' size='icon' className='h-10 w-10' aria-label={label}>
                                <Icon className='size-4' />
                            </Button>
                        </PopoverTrigger>
                    </TooltipTrigger>
                    <TooltipContent side='right'>{label}</TooltipContent>
                </Tooltip>
            ) : (
                <PopoverTrigger asChild>
                    <Button variant='ghost' size='sm' className='h-9 w-full justify-start gap-2 px-3 font-normal'>
                        <Icon className='size-4' />
                        <span className='flex-1 truncate text-left'>{label}</span>
                        {summary && <Badge variant='secondary' className='px-1.5 py-0 text-[10px]'>{summary}</Badge>}
                        <ChevronRight className='size-4 text-muted-foreground' />
                    </Button>
                </PopoverTrigger>
            )}
            <PopoverContent side='right' align='start' sideOffset={12} className={cn('z-[1100] w-72 p-2', contentClassName)}>
                {children}
            </PopoverContent>
        </Popover>
    )
}
