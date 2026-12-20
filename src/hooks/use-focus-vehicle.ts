import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

import { useDeviceStore } from '@/stores/device-store'

interface VehicleRef {
    imei: string
    placa?: string
}

/** Abre el monitoreo con el vehículo seleccionado; el mapa lo enfoca al montarse. */
export function useFocusVehicle() {
    const navigate = useNavigate()
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice)

    return useCallback(
        ({ imei, placa }: VehicleRef) => {
            setSelectedDevice({ imei, placa, model: '' })
            navigate('/maps')
        },
        [navigate, setSelectedDevice],
    )
}
