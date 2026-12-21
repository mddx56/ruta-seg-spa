import { Outlet } from 'react-router-dom'
import Sidebar from './sidebar'
import PermissionGate from './permission-gate'
import useIsCollapsed from '@/hooks/use-is-collapsed'
import { useAccess } from '@/hooks/use-access'
import { useAccessSync } from '@/hooks/use-access-sync'
import { useNotificationsSocket } from '@/hooks/use-notifications-socket'

export default function AppShell() {
    const [isCollapsed, setIsCollapsed] = useIsCollapsed()
    const access = useAccess()
    useAccessSync()
    useNotificationsSocket()

    if (!access) return <div className='p-4 text-center text-muted-foreground'>Cargando permisos...</div>

    return (
        <div className='relative h-full overflow-hidden bg-background'>
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
            <main
                id='content'
                className={`overflow-x-hidden pt-16 transition-[margin] md:overflow-y-hidden md:pt-0 ${isCollapsed ? 'md:ml-14' : 'md:ml-64'} h-full`}
            >
                <PermissionGate>
                    <Outlet />
                </PermissionGate>
            </main>
        </div>
    )
}
