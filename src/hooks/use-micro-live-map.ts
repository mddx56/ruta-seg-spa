import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useMicroRealtimeStore } from '@/stores/micro-realtime-store'
import type { MicroPublicSocketMessage } from '@/types/micro'
import { getEnvVariables } from '@/lib/get-env'

function getWsUrl(): string {
    const env = getEnvVariables()
    if (env.VITE_WS_URL) {
        return env.VITE_WS_URL
    }
    if (env.VITE_API_URL) {
        try {
            const url = new URL(env.VITE_API_URL, window.location.origin)
            const protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
            return `${protocol}//${url.host}`
        } catch (e) {
            console.warn('Error parsing VITE_API_URL to construct WS URL:', e)
        }
    }
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    return `${protocol}//${window.location.host}`
}

const WS_BASE_URL = getWsUrl()

const RECONNECT_BASE_MS = 3_000
const RECONNECT_MAX_MS = 30_000

/**
 * Canal público de tiempo real para el mapa en vivo de Micros.
 * No requiere JWT — usar routeId para escuchar una ruta puntual, o
 * undefined para escuchar el topic `route:all`.
 */
export function useMicroLiveMap(routeId?: string) {
    const { updatePosition, setConnected, setError, reset } = useMicroRealtimeStore()
    const queryClient = useQueryClient()

    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const retryCountRef = useRef(0)

    useEffect(() => {
        let mounted = true
        reset()

        function scheduleReconnect() {
            if (!mounted) return
            clearTimeout(reconnectTimeoutRef.current)
            const delay = Math.min(
                RECONNECT_BASE_MS * Math.pow(2, retryCountRef.current),
                RECONNECT_MAX_MS,
            )
            retryCountRef.current += 1
            reconnectTimeoutRef.current = setTimeout(connect, delay)
        }

        function connect() {
            if (!mounted) return
            const params = routeId ? `?route_id=${encodeURIComponent(routeId)}` : ''
            const wsUrl = `${WS_BASE_URL}/api/realtime/public/ws${params}`
            const ws = new WebSocket(wsUrl)
            wsRef.current = ws

            ws.onopen = () => {
                retryCountRef.current = 0
                setConnected(true)
                setError(null)
            }

            ws.onmessage = (event) => {
                try {
                    for (const line of String(event.data).split('\n').filter(Boolean)) {
                        const msg: MicroPublicSocketMessage = JSON.parse(line)
                        if (msg.event === 'MICRO_POSITION') {
                            updatePosition(msg.data)
                        } else if (msg.event === 'LAP_COMPLETED') {
                            queryClient.invalidateQueries({ queryKey: ['micro-laps'] })
                        }
                    }
                } catch {
                    // mensaje inválido, ignorar
                }
            }

            ws.onerror = () => {
                ws.close()
            }

            ws.onclose = () => {
                wsRef.current = null
                setConnected(false)
                scheduleReconnect()
            }
        }

        connect()

        return () => {
            mounted = false
            clearTimeout(reconnectTimeoutRef.current)
            if (wsRef.current) {
                wsRef.current.onclose = null
                wsRef.current.onerror = null
                wsRef.current.close()
                wsRef.current = null
            }
        }
    }, [routeId])
}
