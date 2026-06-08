import { Button } from '@/components/custom/button'
import { PasswordInput } from '@/components/custom/password-input'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { HTMLAttributes, useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useLocation } from 'react-router-dom'
import { z } from 'zod'
import { authService } from '@/services/auth-service'
import { useAuthStore } from '@/stores/auth-store'
import { User } from '@/types/auth'
import { toast } from 'react-hot-toast'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'

interface UserAuthFormProps extends HTMLAttributes<HTMLDivElement> { }

const formSchema = z.object({
    username: z
        .string()
        .min(1, { message: 'Ingrese su email o nombre de usuario' })
        .min(4, { message: 'Mínimo 4 caracteres' })
        .regex(/^\S+$/, { message: 'No se permiten espacios' }),
    password: z
        .string()
        .min(1, { message: 'Por favor ingresa tu contraseña' })
        .min(4, { message: 'La contraseña debe tener al menos 4 caracteres' }),
})

export function UserAuthForm({ className, ...props }: UserAuthFormProps) {
    const navigate = useNavigate()
    const location = useLocation()
    const login = useAuthStore((state) => state.login)

    const locationState = location.state as { oauthError?: string } | null
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(locationState?.oauthError ?? null)

    useEffect(() => {
        if (locationState?.oauthError) {
            window.history.replaceState({}, document.title)
        }
    }, [])

    const handleGoogleLogin = () => {
        const apiUrl = import.meta.env.VITE_API_URL.trim().replace(/\/$/, '')
        const width = 500
        const height = 600
        const left = Math.round((window.screen.width - width) / 2)
        const top = Math.round((window.screen.height - height) / 2)

        const popup = window.open(
            `${apiUrl}/auth/google`,
            'google_oauth',
            `width=${width},height=${height},left=${left},top=${top},scrollbars=yes`
        )

        if (!popup) {
            setError('El navegador bloqueó la ventana emergente. Permítela e intenta de nuevo.')
            return
        }

        setIsLoading(true)

        const handleMessage = (event: MessageEvent) => {
            if (event.data?.type !== 'google_auth') return

            window.removeEventListener('message', handleMessage)
            clearInterval(pollClosed)
            setIsLoading(false)

            if (event.data.error) {
                setError(event.data.message || 'Error al iniciar sesión con Google')
                return
            }

            const { access_token, refresh_token, user: googleUser } = event.data

            const user: User = {
                id: googleUser.id,
                name: googleUser.name,
                email: googleUser.email,
                username: googleUser.username ?? null,
                telp_number: googleUser.telp_number || '',
                role: googleUser.role,
                role_literal: googleUser.role_literal,
                image_url: googleUser.image_url || '',
                is_verified: googleUser.is_verified,
                is_blocked: googleUser.is_blocked,
                is_google_user: true,
            }

            login(access_token, user, refresh_token)
            toast.success(`Bienvenido, ${user.name}!`, { position: 'bottom-right' })
            setTimeout(() => navigate('/'), 500)
        }

        window.addEventListener('message', handleMessage)

        const pollClosed = setInterval(() => {
            if (popup.closed) {
                clearInterval(pollClosed)
                window.removeEventListener('message', handleMessage)
                setIsLoading(false)
            }
        }, 500)
    }

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: '',
            password: '',
        },
    })

    async function onSubmit(data: z.infer<typeof formSchema>) {
        setIsLoading(true)
        setError(null)

        try {
            const loginResponse = await authService.login(data.username, data.password)

            if (loginResponse.status && loginResponse.data) {
                const { access_token, refresh_token, user } = loginResponse.data

                // Store token and user data
                login(access_token, user, refresh_token)

                toast.success(`Bienvenido, ${user.name}!`, {
                    position: "bottom-right"
                })

                setTimeout(() => navigate('/'), 500)
            } else {
                const errorMessage = loginResponse.error || loginResponse.message || 'Credenciales inválidas'
                setError(errorMessage)
            }
        } catch (error: any) {
            console.error('Login error:', error)
            localStorage.removeItem('auth_token')
            const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Por favor verifica tus credenciales'
            setError(errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className={cn('grid gap-6', className)} {...props}>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className='grid gap-2'>
                        {error && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    {error}
                                </AlertDescription>
                            </Alert>
                        )}
                        <FormField
                            control={form.control}
                            name='username'
                            render={({ field }) => (
                                <FormItem className='space-y-1'>
                                    <FormLabel>Email o nombre de usuario</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder='correo@ejemplo.com o usuario'
                                            autoComplete='email'
                                            {...field}
                                            name='email'
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name='password'
                            render={({ field }) => (
                                <FormItem className='space-y-1'>
                                    <div className='flex items-center justify-between'>
                                        <FormLabel>Contraseña</FormLabel>
                                    </div>
                                    <FormControl>
                                        <PasswordInput placeholder='********' {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button className='mt-2' loading={isLoading}>
                            Ingresar
                        </Button>

                        <div className='relative my-2'>
                            <div className='absolute inset-0 flex items-center'>
                                <span className='w-full border-t' />
                            </div>
                            <div className='relative flex justify-center text-xs uppercase'>
                                <span className='bg-background px-2 text-muted-foreground'>
                                    o continúa con
                                </span>
                            </div>
                        </div>

                        <Button
                            type='button'
                            variant='outline'
                            onClick={handleGoogleLogin}
                            className='w-full gap-2'
                        >
                            <svg viewBox='0 0 24 24' className='h-4 w-4' xmlns='http://www.w3.org/2000/svg'>
                                <path d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z' fill='#4285F4' />
                                <path d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z' fill='#34A853' />
                                <path d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z' fill='#FBBC05' />
                                <path d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z' fill='#EA4335' />
                            </svg>
                            Continuar con Google
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}
