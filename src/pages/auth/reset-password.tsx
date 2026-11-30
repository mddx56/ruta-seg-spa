import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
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
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'
import { authService } from '@/services/auth-service'
import ThemeSwitch from '@/components/theme-switch'
import { useTenantBrand } from '@/hooks/use-tenant-branding'

const schema = z
    .object({
        new_password: z.string().min(4, 'Mínimo 4 caracteres'),
        confirm_password: z.string().min(4, 'Confirma tu contraseña'),
    })
    .refine((d) => d.new_password === d.confirm_password, {
        message: 'Las contraseñas no coinciden',
        path: ['confirm_password'],
    })

type FormValues = z.infer<typeof schema>

export default function ResetPassword() {
    const { appName } = useTenantBrand()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const token = searchParams.get('token')

    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { new_password: '', confirm_password: '' },
    })

    const onSubmit = async (data: FormValues) => {
        if (!token) return
        setIsLoading(true)
        setError(null)
        try {
            const res = await authService.resetPassword(token, data.new_password)
            if (res.status) {
                toast.success('Contraseña restablecida correctamente', { position: 'bottom-right' })
                navigate('/login')
            } else {
                const d = res as any
                setError(d.error || d.message || 'Error inesperado')
            }
        } catch (e: any) {
            const d = e?.response?.data
            setError(d?.error || d?.message || 'Error de conexión')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="relative flex h-svh w-full items-center justify-center bg-background">
            <div className="absolute right-4 top-4 z-50 text-foreground">
                <ThemeSwitch />
            </div>
            <div className="w-full max-w-sm rounded-lg border border-border bg-background/80 px-6 py-8 shadow-lg backdrop-blur-sm">
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">{appName}</h1>
                    <p className="mt-1 text-xs text-muted-foreground">Restablecer contraseña</p>
                </div>

                {!token ? (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                            Enlace inválido. Solicita un nuevo correo de recuperación.
                        </AlertDescription>
                    </Alert>
                ) : (
                    <>
                        {error && (
                            <Alert variant="destructive" className="mb-4">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
                                <FormField
                                    control={form.control}
                                    name="new_password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nueva contraseña</FormLabel>
                                            <FormControl>
                                                <PasswordInput placeholder="••••••••" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="confirm_password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Confirmar contraseña</FormLabel>
                                            <FormControl>
                                                <PasswordInput placeholder="••••••••" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <Button className="mt-2 w-full" loading={isLoading}>
                                    Restablecer contraseña
                                </Button>
                            </form>
                        </Form>
                        <p className="mt-4 text-center text-sm text-muted-foreground">
                            <button
                                type="button"
                                className="underline hover:text-foreground"
                                onClick={() => navigate('/login')}
                            >
                                Volver al inicio de sesión
                            </button>
                        </p>
                    </>
                )}
            </div>
        </div>
    )
}
