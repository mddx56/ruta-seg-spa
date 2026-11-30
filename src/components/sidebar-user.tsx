import { LogOut, PanelLeftClose, PanelLeftOpen, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useLogout } from '@/hooks/use-logout'
import { getInitials } from '@/lib/initials'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

interface SidebarUserProps {
    isCollapsed: boolean
    /** Solo en escritorio: en el celular el menú no se colapsa. */
    onToggleCollapse?: () => void
}

/** Pie fijo del menú lateral: la cuenta (perfil y cerrar sesión) y el botón de colapsar. */
export function SidebarUser({ isCollapsed, onToggleCollapse }: SidebarUserProps) {
    const user = useAuthStore((state) => state.user)
    const navigate = useNavigate()
    const handleLogout = useLogout()

    if (!user) return null

    const toggleLabel = isCollapsed ? 'Expandir menú' : 'Colapsar menú'
    const ToggleIcon = isCollapsed ? PanelLeftOpen : PanelLeftClose

    return (
        <div className={cn('flex shrink-0 gap-1 border-t p-2', isCollapsed ? 'flex-col items-center' : 'items-center')}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant='ghost'
                        className={cn('h-12 min-w-0 gap-2 px-2', isCollapsed ? 'w-10 justify-center px-0' : 'flex-1 justify-start')}
                        aria-label='Cuenta'
                    >
                        <Avatar className='h-8 w-8 shrink-0'>
                            <AvatarImage src={user.image_url} alt={user.name} />
                            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        {!isCollapsed && (
                            <span className='min-w-0 text-left leading-tight'>
                                <span className='block truncate text-sm font-medium'>{user.name}</span>
                                <span className='block truncate text-xs text-muted-foreground'>{user.email}</span>
                            </span>
                        )}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className='w-56' side={isCollapsed ? 'right' : 'top'} align='start'>
                    <DropdownMenuLabel className='font-normal'>
                        <p className='truncate text-sm font-medium'>{user.name}</p>
                        <p className='truncate text-xs text-muted-foreground'>{user.email}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/profile')}>
                        <User className='mr-2 h-4 w-4' />
                        Perfil
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className='mr-2 h-4 w-4' />
                        Cerrar sesión
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {onToggleCollapse && (
                <TooltipProvider delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant='ghost' size='icon' className='h-10 w-10 shrink-0' onClick={onToggleCollapse} aria-label={toggleLabel}>
                                <ToggleIcon className='h-4 w-4' />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side='right'>{toggleLabel}</TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            )}
        </div>
    )
}
