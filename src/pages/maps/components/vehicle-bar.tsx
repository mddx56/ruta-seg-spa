import { usePreferences } from '@/stores/preferences-store'
import type { CategorizedDevice } from '@/types/categorized-device'
import { useFollowDevice } from '../lib/use-follow-device'
import { VehicleBarCompact } from './vehicle-bar-compact'
import { VehicleBarExpanded } from './vehicle-bar-expanded'

interface VehicleBarProps {
    device: CategorizedDevice
    onClose: () => void
}

/** Detalle del vehículo seleccionado; la persona elige entre la barra extendida y la tarjeta comprimida. */
export function VehicleBar({ device, onClose }: VehicleBarProps) {
    const expanded = usePreferences((state) => state.vehicleBarExpanded)
    const setExpanded = usePreferences((state) => state.setVehicleBarExpanded)
    const { following, toggle } = useFollowDevice(device)

    const View = expanded ? VehicleBarExpanded : VehicleBarCompact
    return (
        <View
            device={device}
            following={following}
            onToggleFollow={toggle}
            expanded={expanded}
            onToggleExpanded={() => setExpanded(!expanded)}
            onClose={onClose}
        />
    )
}
