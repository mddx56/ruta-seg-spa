import { MenuIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useVisibleLinks } from '@/hooks/use-access'
import { usePendingAlerts } from '@/hooks/use-pending-alerts'
import { useVisibleAlerts } from '@/hooks/use-visible-alerts'
import { useTenantBrand } from '@/hooks/use-tenant-branding'
import { cn } from '@/lib/utils'
import { useEndUserView } from '@/pages/maps/lib/use-end-user-view'
import { EndUserSidebar } from './end-user-sidebar'
import { withPendingBadge } from './end-user-sidebar/pending-badge'
import Nav from './nav'
import { SidebarUser } from './sidebar-user'

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
    isCollapsed: boolean
    setIsCollapsed: (collapsed: boolean) => void
}

function Brand({ isCollapsed }: { isCollapsed: boolean }) {
    const brand = useTenantBrand()

    return (
        <div className={cn('flex min-w-0 items-center', !isCollapsed && 'gap-2')}>
            <img
                src={brand.logo}
                alt={brand.appName}
                className={cn(
                    'object-contain transition-all dark:drop-shadow-[0_0_8px_rgba(255,255,255,1)]',
                    isCollapsed ? 'h-6 w-auto max-w-[2rem]' : 'h-8 w-auto',
                )}
            />
            {!isCollapsed && <span className='truncate font-medium'>{brand.appName}</span>}
        </div>
    )
}

interface SidebarBodyProps {
    isCollapsed: boolean
    closeNav: () => void
    onToggleCollapse?: () => void
}

function SidebarBody({ isCollapsed, closeNav, onToggleCollapse }: SidebarBodyProps) {
    const endUser = useEndUserView()
    const { data: pending } = usePendingAlerts(endUser)
    const visible = useVisibleLinks()
    const alerts = useVisibleAlerts(pending)
    const links = endUser ? withPendingBadge(visible, alerts.length) : visible

    return (
        <div className='flex h-full min-h-0 flex-col bg-background'>
            <div className='flex h-[var(--header-height)] shrink-0 items-center border-b px-4'>
                <Brand isCollapsed={isCollapsed} />
            </div>

            <ScrollArea type='hover' className='min-h-0 flex-1 [&_[data-radix-scroll-area-viewport]>div]:!block'>
                <Nav isCollapsed={isCollapsed} closeNav={closeNav} links={links} />
                {endUser && <EndUserSidebar isCollapsed={isCollapsed} />}
            </ScrollArea>

            <SidebarUser isCollapsed={isCollapsed} onToggleCollapse={onToggleCollapse} />
        </div>
    )
}

export default function Sidebar({ className, isCollapsed, setIsCollapsed }: SidebarProps) {
    const [navOpened, setNavOpened] = useState(false)

    return (
        <>
            <motion.aside
                initial={false}
                animate={{ width: isCollapsed ? '3.5rem' : '16rem' }}
                transition={{ duration: 0.3, type: 'spring', stiffness: 200, damping: 20 }}
                className={cn('fixed bottom-0 left-0 top-0 z-[1002] hidden h-svh border-r md:block', className)}
            >
                <SidebarBody
                    isCollapsed={isCollapsed}
                    closeNav={() => undefined}
                    onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
                />
            </motion.aside>

            <div className='fixed inset-x-0 top-0 z-[1002] flex h-16 items-center justify-between border-b bg-background px-4 md:hidden'>
                <Brand isCollapsed={false} />
                <Button variant='ghost' size='icon' aria-label='Abrir menú' onClick={() => setNavOpened(true)}>
                    <MenuIcon />
                </Button>
            </div>

            <Sheet open={navOpened} onOpenChange={setNavOpened}>
                <SheetContent side='left' className='flex w-72 flex-col gap-0 p-0 sm:max-w-xs'>
                    <SheetTitle className='sr-only'>Menú</SheetTitle>
                    <SheetDescription className='sr-only'>Navegación principal</SheetDescription>
                    <SidebarBody isCollapsed={false} closeNav={() => setNavOpened(false)} />
                </SheetContent>
            </Sheet>
        </>
    )
}
