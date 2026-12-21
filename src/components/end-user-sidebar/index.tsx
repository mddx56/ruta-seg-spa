import { BellRing, MapPinned } from 'lucide-react'
import { useLocation } from 'react-router-dom'

import { TooltipProvider } from '@/components/ui/tooltip'
import { usePendingAlerts } from '@/hooks/use-pending-alerts'
import { useActiveGeofences } from '@/pages/maps/lib/use-active-geofences'
import { GeofenceList } from '@/pages/maps/components/geofence-list'
import { useGeofenceView } from '@/stores/geofence-view-store'
import { useRealtimeStore } from '@/stores/realtime-store'
import { usePreferences } from '@/stores/preferences-store'
import { RULE_TYPE_LABELS } from '@/types/alarm-rules'
import { AlarmTypeFlyout } from './alarm-type-flyout'
import { FleetStats } from './fleet-stats'
import { FlyoutRow } from './flyout-row'
import { VehicleCategories } from './vehicle-categories'

const MAP_ROUTE = '/maps'

/** Filtros del monitoreo para el cliente final: categorías, geocercas y tipos de alarma al costado del menú. */
export function EndUserSidebar({ isCollapsed }: { isCollapsed: boolean }) {
    const onMap = useLocation().pathname.startsWith(MAP_ROUTE)
    const geofences = useActiveGeofences()
    const selected = useGeofenceView((state) => state.selected)
    const hiddenTypes = usePreferences((state) => state.hiddenAlarmTypes)
    const devices = useRealtimeStore((state) => state.all)
    const { data: pending = [] } = usePendingAlerts()

    const shownGeofences = geofences.filter((geofence) => selected.has(geofence.id)).length
    const totalTypes = Object.keys(RULE_TYPE_LABELS).length
    const shownTypes = totalTypes - hiddenTypes.length

    return (
        <TooltipProvider delayDuration={0}>
            <div className='border-t pb-2'>
                {onMap && !isCollapsed && (
                    <>
                        <FleetStats />
                        <VehicleCategories />
                    </>
                )}
                <div className={isCollapsed ? 'flex flex-col items-center gap-1 pt-2' : 'flex flex-col gap-0.5 px-2 pt-2'}>
                    <FlyoutRow icon={MapPinned} label='Geocercas en el mapa' summary={`${shownGeofences}/${geofences.length}`} collapsed={isCollapsed}>
                        <p className='px-2 pb-2 text-sm font-medium'>Geocercas</p>
                        <GeofenceList geofences={geofences} devices={onMap ? devices : undefined} />
                    </FlyoutRow>
                    <FlyoutRow icon={BellRing} label='Tipos de alarma' summary={`${shownTypes}/${totalTypes}`} collapsed={isCollapsed}>
                        <AlarmTypeFlyout pending={pending} />
                    </FlyoutRow>
                </div>
            </div>
        </TooltipProvider>
    )
}
