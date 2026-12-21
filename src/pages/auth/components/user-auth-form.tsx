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
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { authService } from '@/services/auth-service'
import { useAuthStore } from '@/stores/auth-store'
import { User } from '@/types/auth'
import { toast } from 'react-hot-toast'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, Mail, ArrowLeft } from 'lucide-react'
import { appendTenantQuery } from '@/lib/tenant'
import { startSession } from '@/lib/session-start'
import { usePublicTenant } from '@/hooks/use-public-tenant'
import { isGoogleLoginEnabled } from '@/types/tenants'

type View = 'login' | 'signup' | 'forgot' | 'check-email' | 'verify-email' | 'reset-password'
type CheckEmailCtx = 'verify' | 'reset'

interface UserAuthFormProps extends HTMLAttributes<HTMLDivElement> {}

// ─── Schemas ─────────────────────────────────────────────────────────────────

const loginSchema = z.object({
    identifier: z
        .string()
        .trim()
        .min(1, 'Ingrese su email o usuario')
        .min(4, 'Mínimo 4 caracteres')
        .regex(/^\S+$/, 'Sin espacios'),
    password: z
        .string()
        .min(1, 'Ingresa tu contraseña')
        .min(4, 'Mínimo 4 caracteres'),
})

const signupSchema = z.object({
    name: z.string().min(2, 'Mínimo 2 caracteres').max(100, 'Máximo 100 caracteres'),
    email: z.string().trim().toLowerCase().email('Email inválido'),
    password: z.string().min(4, 'Mínimo 4 caracteres'),
    username: z
        .string()
        .min(4, 'Mínimo 4 caracteres')
        .max(20, 'Máximo 20 caracteres')
        .regex(/^\S+$/, 'Sin espacios')
        .optional()
        .or(z.literal('')),
    telp_number: z
        .string()
        .min(7, 'Mínimo 7 dígitos')
        .max(20, 'Máximo 20 dígitos')
        .optional()
        .or(z.literal('')),
})

const forgotSchema = z.object({
    email: z.string().trim().toLowerCase().email('Email inválido'),
})

const verifyEmailSchema = z.object({
    otp: z.string().length(4, 'El código tiene 4 dígitos'),
})

const resetPasswordSchema = z
    .object({
        token: z.string().min(1, 'Token requerido'),
        new_password: z.string().min(4, 'Mínimo 4 caracteres'),
        confirm_password: z.string().min(4, 'Confirma tu contraseña'),
    })
    .refine((d) => d.new_password === d.confirm_password, {
        message: 'Las contraseñas no coinciden',
        path: ['confirm_password'],
    })

// ─── Helpers ─────────────────────────────────────────────────────────────────

const apiError = (error: any): string => {
    const d = error?.response?.data
    if (d) {
        if (d.error && typeof d.error === 'string') return d.error
        if (typeof d.data === 'string') return d.data
        return d.message || 'Error inesperado'
    }
    return 'Error de conexión'
}

const responseError = (res: any): string => {
    if (res.error && typeof res.error === 'string') return res.error
    if (typeof res.data === 'string') return res.data
    return res.message || 'Error inesperado'
}

// ─── Component ───────────────────────────────────────────────────────────────

export function UserAuthForm({ className, ...props }: UserAuthFormProps) {
    const navigate = useNavigate()
    const location = useLocation()
    const [searchParams] = useSearchParams()
    const login = useAuthStore((state) => state.login)
    const pendingEmail = useAuthStore((state) => state.pendingEmail) ?? ''
    const setPendingEmail = useAuthStore((state) => state.setPendingEmail)
    const clearPendingEmail = useAuthStore((state) => state.clearPendingEmail)

    const locationState = location.state as { oauthError?: string } | null

    const [view, setView] = useState<View>('login')
    const [checkEmailCtx, setCheckEmailCtx] = useState<CheckEmailCtx>('verify')
    const [isLoading, setIsLoading] = useState(false)
    const [resendLoading, setResendLoading] = useState(false)
    const { data: publicTenant } = usePublicTenant()
    const showGoogleLogin = isGoogleLoginEnabled(publicTenant?.settings)
    const [error, setError] = useState<string | null>(locationState?.oauthError ?? null)

    // ─── Forms ───────────────────────────────────────────────────────────────

    const loginForm = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: { identifier: '', password: '' },
    })

    const signupForm = useForm<z.infer<typeof signupSchema>>({
        resolver: zodResolver(signupSchema),
        defaultValues: { name: '', email: '', password: '', username: '', telp_number: '' },
    })

    const forgotForm = useForm<z.infer<typeof forgotSchema>>({
        resolver: zodResolver(forgotSchema),
        defaultValues: { email: '' },
    })

    const verifyForm = useForm<z.infer<typeof verifyEmailSchema>>({
        resolver: zodResolver(verifyEmailSchema),
        defaultValues: { otp: '' },
    })

    const resetForm = useForm<z.infer<typeof resetPasswordSchema>>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: { token: '', new_password: '', confirm_password: '' },
    })

    useEffect(() => {
        if (locationState?.oauthError) window.history.replaceState({}, document.title)

        const token = searchParams.get('token')
        const type = searchParams.get('type')

        if (token && type === 'verify') {
            setView('verify-email')
        } else if (token && type === 'reset') {
            resetForm.setValue('token', token)
            setView('reset-password')
        }
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const goTo = (v: View) => {
        setError(null)
        setView(v)
    }

    // ─── Google Login ─────────────────────────────────────────────────────────

    const handleGoogleLogin = () => {
        const apiUrl = import.meta.env.VITE_API_URL.trim().replace(/\/$/, '')
        const width = 500, height = 600
        const left = Math.round((window.screen.width - width) / 2)
        const top = Math.round((window.screen.height - height) / 2)

        const popup = window.open(
            appendTenantQuery(`${apiUrl}/auth/google`),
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

    // ─── Submit handlers ──────────────────────────────────────────────────────

    const onLogin = async (data: z.infer<typeof loginSchema>) => {
        setIsLoading(true)
        setError(null)
        try {
            const res = await authService.login(data.identifier, data.password)
            if (res.status && res.data) {
                startSession(res.data)
                toast.success(`Bienvenido, ${res.data.user.name}!`, { position: 'bottom-right' })
                setTimeout(() => navigate('/'), 500)
            } else {
                setError(responseError(res))
            }
        } catch (e: any) {
            localStorage.removeItem('auth_token')
            setError(apiError(e))
        } finally {
            setIsLoading(false)
        }
    }

    const onSignup = async (data: z.infer<typeof signupSchema>) => {
        setIsLoading(true)
        setError(null)
        try {
            const payload = {
                name: data.name,
                email: data.email,
                password: data.password,
                ...(data.username ? { username: data.username } : {}),
                ...(data.telp_number ? { telp_number: data.telp_number } : {}),
            }
            const res = await authService.signup(payload)
            if (res.status) {
                setPendingEmail(data.email)
                setCheckEmailCtx('verify')
                toast.success('¡Cuenta creada! Verifica tu email.', { position: 'bottom-right' })
                goTo('check-email')
            } else {
                setError(responseError(res))
            }
        } catch (e: any) {
            setError(apiError(e))
        } finally {
            setIsLoading(false)
        }
    }

    const onForgot = async (data: z.infer<typeof forgotSchema>) => {
        setIsLoading(true)
        setError(null)
        try {
            const res = await authService.sendPasswordReset(data.email)
            if (res.status) {
                setPendingEmail(data.email)
                setCheckEmailCtx('reset')
                goTo('check-email')
            } else {
                setError(responseError(res))
            }
        } catch (e: any) {
            setError(apiError(e))
        } finally {
            setIsLoading(false)
        }
    }

    const onVerifyEmail = async (data: z.infer<typeof verifyEmailSchema>) => {
        setIsLoading(true)
        setError(null)
        try {
            const res = await authService.verifyEmail(pendingEmail, data.otp)
            if (res.status) {
                clearPendingEmail()
                toast.success('Email verificado correctamente', { position: 'bottom-right' })
                goTo('login')
            } else {
                setError(responseError(res))
            }
        } catch (e: any) {
            setError(apiError(e))
        } finally {
            setIsLoading(false)
        }
    }

    const onResetPassword = async (data: z.infer<typeof resetPasswordSchema>) => {
        setIsLoading(true)
        setError(null)
        try {
            const res = await authService.resetPassword(data.token, data.new_password)
            if (res.status) {
                toast.success('Contraseña restablecida correctamente', { position: 'bottom-right' })
                goTo('login')
            } else {
                setError(responseError(res))
            }
        } catch (e: any) {
            setError(apiError(e))
        } finally {
            setIsLoading(false)
        }
    }

    const onResend = async () => {
        if (!pendingEmail) return
        setResendLoading(true)
        try {
            if (checkEmailCtx === 'verify') {
                await authService.sendVerificationEmail(pendingEmail)
            } else {
                await authService.sendPasswordReset(pendingEmail)
            }
            toast.success('Email reenviado', { position: 'bottom-right' })
        } catch {
            toast.error('No se pudo reenviar el email', { position: 'bottom-right' })
        } finally {
            setResendLoading(false)
        }
    }

    // ─── Shared elements ──────────────────────────────────────────────────────

    const errorBlock = error && (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
        </Alert>
    )

    const googleButton = (
        <Button
            type="button"
            variant="outline"
            onClick={handleGoogleLogin}
            className="w-full gap-2"
            disabled={isLoading}
        >
            <svg viewBox="0 0 24 24" className="h-4 w-4" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continuar con Google
        </Button>
    )

    const divider = (
        <div className="relative my-1">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background/80 px-2 text-muted-foreground">o continúa con</span>
            </div>
        </div>
    )

    const backToLogin = (
        <button
            type="button"
            onClick={() => goTo('login')}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
            <ArrowLeft className="h-4 w-4" /> Volver al inicio de sesión
        </button>
    )

    // ─── Views ────────────────────────────────────────────────────────────────

    if (view === 'login') {
        return (
            <div className={cn('grid gap-4', className)} {...props}>
                {errorBlock}
                {showGoogleLogin && googleButton}
                {showGoogleLogin && divider}
                <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLogin)} className="grid gap-3">
                        <FormField
                            control={loginForm.control}
                            name="identifier"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>Email o nombre de usuario</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="correo@ejemplo.com o usuario"
                                            autoComplete="email"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={loginForm.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <FormLabel>Contraseña</FormLabel>
                                        <button
                                            type="button"
                                            onClick={() => goTo('forgot')}
                                            className="text-xs text-muted-foreground hover:text-primary underline-offset-2 hover:underline"
                                        >
                                            ¿Olvidaste tu contraseña?
                                        </button>
                                    </div>
                                    <FormControl>
                                        <PasswordInput placeholder="********" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button className="mt-1" loading={isLoading}>
                            Ingresar
                        </Button>
                    </form>
                </Form>
                <p className="text-center text-sm text-muted-foreground">
                    ¿No tienes cuenta?{' '}
                    <button
                        type="button"
                        onClick={() => goTo('signup')}
                        className="text-primary hover:underline underline-offset-2 font-medium"
                    >
                        Regístrate
                    </button>
                </p>
            </div>
        )
    }

    if (view === 'signup') {
        return (
            <div className={cn('grid gap-2', className)} {...props}>
                <h2 className="text-lg font-semibold">Crear cuenta</h2>
                {errorBlock}
                <Form {...signupForm}>
                    <form onSubmit={signupForm.handleSubmit(onSignup)} className="grid gap-2">
                        <FormField
                            control={signupForm.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>
                                        Nombre completo <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="Juan Pérez" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={signupForm.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>
                                        Email <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="correo@ejemplo.com"
                                            type="email"
                                            autoComplete="email"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={signupForm.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>
                                        Contraseña <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <FormControl>
                                        <PasswordInput placeholder="Mínimo 4 caracteres" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={signupForm.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>
                                        Nombre de usuario{' '}
                                        <span className="text-xs text-muted-foreground">(opcional)</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="juanp123" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={signupForm.control}
                            name="telp_number"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>
                                        Teléfono{' '}
                                        <span className="text-xs text-muted-foreground">(opcional)</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="591-70000000" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button className="mt-0" loading={isLoading}>
                            Crear cuenta
                        </Button>
                    </form>
                </Form>
                <p className="text-center text-sm text-muted-foreground">
                    ¿Ya tienes cuenta?{' '}
                    <button
                        type="button"
                        onClick={() => goTo('login')}
                        className="text-primary hover:underline underline-offset-2 font-medium"
                    >
                        Inicia sesión
                    </button>
                </p>
            </div>
        )
    }

    if (view === 'forgot') {
        return (
            <div className={cn('grid gap-4', className)} {...props}>
                <div className="space-y-1">
                    {backToLogin}
                    <h2 className="text-lg font-semibold mt-2">Olvidé mi contraseña</h2>
                    <p className="text-sm text-muted-foreground">
                        Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña.
                    </p>
                </div>
                {errorBlock}
                <Form {...forgotForm}>
                    <form onSubmit={forgotForm.handleSubmit(onForgot)} className="grid gap-3">
                        <FormField
                            control={forgotForm.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input placeholder="correo@ejemplo.com" type="email" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button className="mt-1" loading={isLoading}>
                            Enviar enlace
                        </Button>
                    </form>
                </Form>
            </div>
        )
    }

    if (view === 'check-email') {
        const isVerify = checkEmailCtx === 'verify'
        return (
            <div className={cn('grid gap-4 text-center', className)} {...props}>
                <div className="flex justify-center">
                    <div className="rounded-full bg-primary/10 p-4">
                        <Mail className="h-8 w-8 text-primary" />
                    </div>
                </div>
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold">Revisa tu correo</h2>
                    <p className="text-sm text-muted-foreground">
                        {isVerify ? (
                            <>
                                Enviamos un email a <strong>{pendingEmail}</strong> para verificar tu
                                cuenta.
                            </>
                        ) : (
                            <>
                                Enviamos un enlace a <strong>{pendingEmail}</strong> para restablecer
                                tu contraseña.
                            </>
                        )}
                    </p>
                </div>
                {isVerify && (
                    <Button onClick={() => goTo('verify-email')}>Tengo el código</Button>
                )}
                <Button variant="outline" onClick={onResend} disabled={resendLoading}>
                    {resendLoading ? 'Reenviando...' : 'Reenviar correo'}
                </Button>
                <div className="flex justify-center">{backToLogin}</div>
            </div>
        )
    }

    if (view === 'verify-email') {
        return (
            <div className={cn('grid gap-4', className)} {...props}>
                <div className="space-y-1">
                    <button
                        type="button"
                        onClick={() => goTo('check-email')}
                        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="h-4 w-4" /> Volver
                    </button>
                    <h2 className="text-lg font-semibold mt-2">Verificar email</h2>
                    <p className="text-sm text-muted-foreground">
                        Ingresa el código de 4 dígitos enviado a <strong>{pendingEmail}</strong>.
                    </p>
                </div>
                {errorBlock}
                <Form {...verifyForm}>
                    <form onSubmit={verifyForm.handleSubmit(onVerifyEmail)} className="grid gap-3">
                        <FormField
                            control={verifyForm.control}
                            name="otp"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>Código OTP</FormLabel>
                                    <FormControl>
                                        <Input placeholder="1234" maxLength={4} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button className="mt-1" loading={isLoading}>
                            Verificar
                        </Button>
                    </form>
                </Form>
            </div>
        )
    }

    if (view === 'reset-password') {
        return (
            <div className={cn('grid gap-4', className)} {...props}>
                <div className="space-y-1">
                    {backToLogin}
                    <h2 className="text-lg font-semibold mt-2">Nueva contraseña</h2>
                    <p className="text-sm text-muted-foreground">
                        Ingresa el código de tu email y tu nueva contraseña.
                    </p>
                </div>
                {errorBlock}
                <Form {...resetForm}>
                    <form onSubmit={resetForm.handleSubmit(onResetPassword)} className="grid gap-3">
                        <FormField
                            control={resetForm.control}
                            name="token"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>Código de restablecimiento</FormLabel>
                                    <FormControl>
                                        <Input placeholder="eyJhbGci..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={resetForm.control}
                            name="new_password"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>Nueva contraseña</FormLabel>
                                    <FormControl>
                                        <PasswordInput placeholder="Mínimo 4 caracteres" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={resetForm.control}
                            name="confirm_password"
                            render={({ field }) => (
                                <FormItem className="space-y-1">
                                    <FormLabel>Confirmar contraseña</FormLabel>
                                    <FormControl>
                                        <PasswordInput placeholder="Repite la contraseña" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button className="mt-1" loading={isLoading}>
                            Restablecer contraseña
                        </Button>
                    </form>
                </Form>
            </div>
        )
    }

    return null
}
