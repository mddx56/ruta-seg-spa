import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'
import { useAuthStore } from '@/stores/auth-store'
import type { MicroPrivateSocketMessage } from '@/types/micro'
import {
    buildWsUrl,
    WS_CLOSE_TOKEN_EXPIRED,
    WS_CLOSE_INVALID_TOKEN,
    WS_CLOSE_TENANT_NOT_RESOLVED,
    nextReconnectDelay,
    refreshAuthTokenShared,
    SessionExpiredError,
} from '@/lib/realtime-ws'

/**
 * Canal privado (admin) de tiempo real para Micros: toast de multas nuevas
 * (NOTIFICATION type=FINE_GENERATED) y refresco de vueltas (LAP_COMPLETED).
 * Montar UNA SOLA VEZ (página del mapa en vivo de Micros).
 */
export function useMicroAdminAlerts() {
    const queryClient = useQueryClient()

    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const retryCountRef = useRef(0)

    useEffect(() => {
        let mounted = true
        const { getToken, logout } = useAuthStore.getState()

        function scheduleReconnect() {
            if (!mounted) return
            clearTimeout(reconnectTimeoutRef.current)
            const delay = nextReconnectDelay(retryCountRef.current)
            retryCountRef.current += 1
            reconnectTimeoutRef.current = setTimeout(connect, delay)
        }

        async function handleTokenExpired() {
            try {
                await refreshAuthTokenShared()
                retryCountRef.current = 0
                if (mounted) connect()
            } catch (err) {
                if (err instanceof SessionExpiredError) {
                    logout()
                } else {
                    console.warn('[WS Micros] No se pudo refrescar el token, se reintenta:', err)
                    scheduleReconnect()
                }
            }
        }

        function connect() {
            if (!mounted) return
            const token = getToken()
            if (!token) {
                scheduleReconnect()
                return
            }

            const wsUrl = buildWsUrl(`/api/realtime/ws?token=${encodeURIComponent(token)}`)
            const ws = new WebSocket(wsUrl)
            wsRef.current = ws

            ws.onopen = () => {
                retryCountRef.current = 0
            }

            ws.onmessage = (event) => {
                try {
                    for (const line of String(event.data).split('\n').filter(Boolean)) {
                        const msg: MicroPrivateSocketMessage = JSON.parse(line)
                        if (msg.event === 'NOTIFICATION' && msg.data.type === 'FINE_GENERATED') {
                            toast.error(msg.data.message || msg.data.title)
                            queryClient.invalidateQueries({ queryKey: ['micro-fines'] })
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

                if (event.code === WS_CLOSE_TOKEN_EXPIRED) {
                    handleTokenExpired()
                    return
                }

                if (event.code === WS_CLOSE_INVALID_TOKEN) {
                    logout()
                    return
                }

                if (event.code === WS_CLOSE_TENANT_NOT_RESOLVED) {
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
    }, [])
}
