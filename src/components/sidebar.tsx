import { MenuIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import permissions from '@/data/role-permissions.json'
import { sidelinks } from '@/data/sidelinks'
import { useTenantBrand } from '@/hooks/use-tenant-branding'
import { isSuperAdminRole } from '@/lib/roles'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import Nav from './nav'
import { findSidebarPanel } from './sidebar-panels'
import { SidebarUser } from './sidebar-user'

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
    isCollapsed: boolean
    setIsCollapsed: (collapsed: boolean) => void
}

function useVisibleLinks() {
    const role = useAuthStore((state) => state.user?.role)

    return useMemo(() => {
        const userRole = (role ? String(role) : 'user').trim().toLowerCase()
        const allowed = (permissions as Record<string, string[]>)[userRole] ?? []
        const isSuperAdmin = isSuperAdminRole(role)

        return sidelinks
            .filter((link) => allowed.includes('*') || allowed.includes(link.title))
            .map((link) =>
                link.sub ? { ...link, sub: link.sub.filter((item) => !item.superAdminOnly || isSuperAdmin) } : link,
            )
    }, [role])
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
    const links = useVisibleLinks()
    const { pathname } = useLocation()
    const Panel = findSidebarPanel(pathname)

    return (
        <div className='flex h-full min-h-0 flex-col bg-background'>
            <div className='flex h-[var(--header-height)] shrink-0 items-center border-b px-4'>
                <Brand isCollapsed={isCollapsed} />
            </div>

            <ScrollArea type='hover' className={cn('min-h-0', Panel ? 'max-h-[45%] shrink-0' : 'flex-1')}>
                <Nav className='w-full' isCollapsed={isCollapsed} closeNav={closeNav} links={links} />
            </ScrollArea>

            {Panel && <Panel collapsed={isCollapsed} />}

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
