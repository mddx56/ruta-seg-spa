import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth-store'
import { User } from '@/types/auth'

export default function GoogleCallbackPage() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const login = useAuthStore((state) => state.login)

    useEffect(() => {
        const error = searchParams.get('error')
        const message = searchParams.get('message')

        if (error) {
            navigate('/login', {
                replace: true,
                state: { oauthError: message || 'Error al iniciar sesión con Google' },
            })
            return
        }

        const access_token = searchParams.get('access_token')
        const refresh_token = searchParams.get('refresh_token')
        const user_id = searchParams.get('user_id')
        const name = searchParams.get('name')
        const email = searchParams.get('email')
        const role = searchParams.get('role')
        const image_url = searchParams.get('image_url')
        const is_verified = searchParams.get('is_verified')

        if (!access_token || !user_id || !name || !email || !role) {
            navigate('/login', {
                replace: true,
                state: { oauthError: 'Respuesta inválida del servidor de autenticación' },
            })
            return
        }

        const user: User = {
            id: user_id,
            name,
            email,
            username: null,
            telp_number: '',
            role,
            image_url: image_url || '',
            is_verified: is_verified === 'true',
            is_blocked: false,
            is_google_user: true,
        }

        login(access_token, user, refresh_token ?? undefined)

        const redirectTo = sessionStorage.getItem('oauth_redirect') || '/'
        sessionStorage.removeItem('oauth_redirect')

        navigate(redirectTo, { replace: true })
    }, [])

    return (
        <div className="flex h-screen items-center justify-center">
            <div className="text-center space-y-4">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
                <p className="text-sm text-muted-foreground">Iniciando sesión...</p>
            </div>
        </div>
    )
}
