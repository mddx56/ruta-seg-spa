import { sidelinks } from '@/data/sidelinks'
import permissions from '@/data/role-permissions.json'
import { cn } from '@/lib/utils'
import { ChevronLeftIcon, MenuIcon, XIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from './custom/button'
import { Layout, LayoutHeader } from './custom/layout'
import Nav from './nav'
import { motion, AnimatePresence } from 'motion/react'
import { useAuthStore } from '@/stores/auth-store'
import { isSuperAdminRole } from '@/lib/roles'

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
    isCollapsed: boolean
    setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>
}

export default function Sidebar2({
    className,
    isCollapsed,
    setIsCollapsed,
}: SidebarProps) {
    const [navOpened, setNavOpened] = useState(false)
    const [isMobile, setIsMobile] = useState(false)
    const { user } = useAuthStore()

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768)
        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    useEffect(() => {
        if (navOpened) {
            document.body.classList.add('overflow-hidden')
        } else {
            document.body.classList.remove('overflow-hidden')
        }
    }, [navOpened])

    return (
        <motion.aside
            initial={false}
            animate={{
                width: isMobile ? '100%' : (isCollapsed ? '3.5rem' : '16rem')
            }}
            transition={{ duration: 0.3, type: 'spring', stiffness: 200, damping: 20 }}
            className={cn(
                `fixed left-0 right-0 top-0 z-[1002] border-r-2 border-r-muted md:bottom-0 md:right-auto md:h-svh`,
                className
            )}
        >
            <div
                onClick={() => setNavOpened(false)}
                className={`absolute inset-0 transition-[opacity] delay-100 duration-700 ${navOpened ? 'h-svh opacity-50' : 'h-0 opacity-0'} w-full bg-black md:hidden`}
            />

            <Layout>
                <LayoutHeader className='sticky top-0 justify-between px-4 py-3 shadow md:px-4'>
                    <div className={`flex items-center ${!isCollapsed ? 'gap-2' : ''}`}>
                        <img src='/logort.png' className={`transition-all object-contain dark:drop-shadow-[0_0_8px_rgba(255,255,255,1)] ${isCollapsed ? 'h-6 w-auto max-w-[2rem]' : 'h-8 w-auto'}`} alt='Logo' />

                        <AnimatePresence>
                            {!isCollapsed && (
                                <motion.div
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: 'auto' }}
                                    exit={{ opacity: 0, width: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="flex flex-col justify-end truncate overflow-hidden whitespace-nowrap"
                                >
                                    <span className='font-medium'>Ruta Segura</span>
                                    <span className='text-xs'>{(user?.username || user?.name || 'Usuario').slice(0, 8)}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <Button
                        variant='ghost'
                        size='icon'
                        className='md:hidden'
                        aria-label='Toggle Navigation'
                        aria-controls='sidebar-menu'
                        aria-expanded={navOpened}
                        onClick={() => setNavOpened((prev) => !prev)}
                    >
                        {navOpened ? <XIcon /> : <MenuIcon />}
                    </Button>
                </LayoutHeader>

                <Nav
                    id='sidebar-menu'
                    className={`h-full flex-1 overflow-auto ${navOpened ? 'max-h-screen' : 'max-h-0 py-0 md:max-h-screen md:py-2'}`}
                    closeNav={() => setNavOpened(false)}
                    isCollapsed={isCollapsed}
                    links={sidelinks
                        .filter((link) => {
                            const userRole = (user?.role ? String(user.role) : 'user').trim().toLowerCase()
                            // @ts-ignore
                            const allowedLinks = permissions[userRole] || []
                            if (allowedLinks.includes('*')) return true
                            return allowedLinks.includes(link.title)
                        })
                        .map((link) =>
                            link.sub
                                ? { ...link, sub: link.sub.filter((item) => !item.superAdminOnly || isSuperAdminRole(user?.role)) }
                                : link,
                        )}
                />

                <Button
                    onClick={() => setIsCollapsed((prev) => !prev)}
                    size='icon'
                    variant='outline'
                    className='absolute -right-5 top-1/2 hidden rounded-full md:inline-flex'
                >
                    <ChevronLeftIcon
                        className={`h-5 w-5 ${isCollapsed ? 'rotate-180' : ''}`}
                    />
                </Button>
            </Layout>
        </motion.aside>
    )
}
