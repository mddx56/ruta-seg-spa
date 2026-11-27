import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useMicroRealtimeStore } from '@/stores/micro-realtime-store'
import type { MicroPublicSocketMessage } from '@/types/micro'
import { buildWsUrl, nextReconnectDelay, WS_CLOSE_TENANT_NOT_RESOLVED } from '@/lib/realtime-ws'

/**
 * Canal público de tiempo real para el mapa en vivo de Micros.
 * No requiere JWT — usar routeId para escuchar una ruta puntual, o
 * undefined para escuchar el topic `route:all`.
 */
export function useMicroLiveMap(routeId?: string) {
    const queryClient = useQueryClient()

    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const retryCountRef = useRef(0)

    useEffect(() => {
        let mounted = true
        // Acciones estables leídas una vez: evita suscribir este efecto a cambios de estado.
        const { updatePosition, setConnected, setError, reset } = useMicroRealtimeStore.getState()
        reset()

        function scheduleReconnect() {
            if (!mounted) return
            clearTimeout(reconnectTimeoutRef.current)
            const delay = nextReconnectDelay(retryCountRef.current)
            retryCountRef.current += 1
            reconnectTimeoutRef.current = setTimeout(connect, delay)
        }

        function connect() {
            if (!mounted) return
            const params = routeId ? `?route_id=${encodeURIComponent(routeId)}` : ''
            const wsUrl = buildWsUrl(`/api/realtime/public/ws${params}`)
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

            ws.onclose = (event) => {
                wsRef.current = null
                setConnected(false)
                if (event.code === WS_CLOSE_TENANT_NOT_RESOLVED) {
                    setError('Empresa no reconocida o deshabilitada.')
                    return
                }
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
