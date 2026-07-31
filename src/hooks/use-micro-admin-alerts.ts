import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'
import { useAuthStore } from '@/stores/auth-store'
import type { MicroPrivateSocketMessage } from '@/types/micro'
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

const WS_CLOSE_TOKEN_EXPIRED = 4001
const WS_CLOSE_INVALID_TOKEN = 4002

const RECONNECT_BASE_MS = 3_000
const RECONNECT_MAX_MS = 30_000

/**
 * Canal privado (admin) de tiempo real para Micros: toast de multas nuevas
 * (NOTIFICATION type=FINE_GENERATED) y refresco de vueltas (LAP_COMPLETED).
 * Montar UNA SOLA VEZ (página del mapa en vivo de Micros).
 */
export function useMicroAdminAlerts() {
    const { getToken, login, logout } = useAuthStore()
    const queryClient = useQueryClient()

    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const retryCountRef = useRef(0)
    const isRefreshingRef = useRef(false)

    useEffect(() => {
        let mounted = true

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

        async function handleTokenExpired() {
            if (isRefreshingRef.current) return
            isRefreshingRef.current = true

            const REFRESH_TOKEN_KEY = 'auth_refresh_token'
            const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)

            if (!refreshToken) {
                logout()
                return
            }

            try {
                const { authService } = await import('@/services/auth-service')
                const result = await authService.refreshToken(refreshToken)
                const { access_token, refresh_token: newRefreshToken } = (result as any).data ?? result

                const currentUser = useAuthStore.getState().user
                if (currentUser) {
                    login(access_token, currentUser, newRefreshToken ?? refreshToken)
                } else {
                    useAuthStore.setState({ token: access_token })
                    localStorage.setItem('auth_token', access_token)
                    if (newRefreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken)
                }

                retryCountRef.current = 0
                if (mounted) connect()
            } catch (err) {
                console.error('[WS Micros] Error al refrescar token, cerrando sesión:', err)
                logout()
            } finally {
                isRefreshingRef.current = false
            }
        }

        function connect() {
            if (!mounted) return
            const token = getToken()
            if (!token) return

            const wsUrl = `${WS_BASE_URL}/api/realtime/ws?token=${encodeURIComponent(token)}`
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
