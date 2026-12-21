import { useEffect, useState } from 'react'

import { useMapInstance } from '@/components/map/base-map'
import { hasValidPosition } from '@/lib/device-category'
import type { CategorizedDevice } from '@/types/categorized-device'

const FOLLOW_ZOOM = 16
const FOLLOW_DURATION_MS = 600

/** Mantiene el vehículo centrado mientras se mueve; arrastrar el mapa o cambiar de vehículo lo suelta. */
export function useFollowDevice(device: CategorizedDevice) {
    const map = useMapInstance()
    const [following, setFollowing] = useState(false)
    const { imei, latitude, longitude } = device

    useEffect(() => setFollowing(false), [imei])

    useEffect(() => {
        if (!map || !following) return
        const stop = () => setFollowing(false)
        map.on('dragstart', stop)
        return () => {
            map.off('dragstart', stop)
        }
    }, [map, following])

    useEffect(() => {
        if (!map || !following || !hasValidPosition(device)) return
        map.easeTo({ center: [longitude, latitude], zoom: Math.max(map.getZoom(), FOLLOW_ZOOM), duration: FOLLOW_DURATION_MS })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, following, latitude, longitude])

    return { following, toggle: () => setFollowing((current) => !current) }
}
