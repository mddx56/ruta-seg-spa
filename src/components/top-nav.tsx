import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { MenuIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from './custom/button'
import { useAuthStore } from '@/stores/auth-store'
import permissions from '@/data/role-permissions.json'

interface TopNavProps extends React.HTMLAttributes<HTMLElement> {
    links: {
        title: string
        href: string
        isActive: boolean
    }[]
}

export function TopNav({ className, links, ...props }: TopNavProps) {
    const { user } = useAuthStore()

    const userRole = (user?.role ? String(user.role) : 'user').trim().toLowerCase()
    // @ts-ignore
    const allowedLinks = permissions[userRole] || []

    const filteredLinks = links.filter((link) => {
        if (allowedLinks.includes('*')) return true
        return allowedLinks.includes(link.title)
    })

    return (
        <>
            <div className='md:hidden'>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button size='icon' variant='outline'>
                            <MenuIcon />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side='bottom' align='start'>
                        {filteredLinks.map(({ title, href, isActive }) => (
                            <DropdownMenuItem key={`${title}-${href}`} asChild>
                                <Link
                                    to={href}
                                    className={!isActive ? 'text-muted-foreground' : ''}
                                >
                                    {title}
                                </Link>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <nav
                className={cn(
                    'hidden items-center space-x-4 md:flex lg:space-x-6',
                    className
                )}
                {...props}
            >
                {filteredLinks.map(({ title, href, isActive }) => (
                    <Link
                        key={`${title}-${href}`}
                        to={href}
                        className={`text-sm font-medium transition-colors hover:text-primary ${isActive ? '' : 'text-muted-foreground'}`}
                    >
                        {title}
                    </Link>
                ))}
            </nav>
        </>
    )
}
