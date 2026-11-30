import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

import { authService } from '@/services/auth-service'
import { useAuthStore } from '@/stores/auth-store'

/** Cierra la sesión y limpia la caché para no mostrar datos de la persona anterior. */
export function useLogout() {
    const logout = useAuthStore((state) => state.logout)
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    return async () => {
        try {
            await authService.logout()
        } catch (error) {
            console.error('Error logging out:', error)
        }
        logout()
        queryClient.clear()
        toast.success('Sesión cerrada correctamente', { position: 'bottom-right' })
        navigate('/login', { replace: true })
    }
}
