import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/custom/button'
import { useAuthStore } from '@/stores/auth-store'
import { userService } from '@/services/user-service'
import { authService } from '@/services/auth-service'
import { useQuery } from '@tanstack/react-query'
import { Loader2, LogOut, Mail, Phone, Shield } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'

interface UserProfileModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function UserProfileModal({ open, onOpenChange }: UserProfileModalProps) {
    const navigate = useNavigate()
    const { user, logout } = useAuthStore()
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    const { data: userMeData, isLoading } = useQuery({
        queryKey: ['user', 'me'],
        queryFn: async () => userService.getCurrentUser(),
        enabled: open,
        staleTime: 1000 * 60 * 5,
    })

    const currentUser = userMeData?.data || user

    const handleLogout = async () => {
        setIsLoggingOut(true)
        try {
            await authService.logout()
        } catch (error) {
            console.error('Error logging out:', error)
        }
        logout()
        toast.success('Sesión cerrada correctamente')
        onOpenChange(false)
        setTimeout(() => {
            navigate('/login')
            setIsLoggingOut(false)
        }, 300)
    }

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Perfil de Usuario</DialogTitle>
                    <DialogDescription>
                        Información de tu cuenta
                    </DialogDescription>
                </DialogHeader>

                {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : currentUser ? (
                    <div className="space-y-6">
                        <div className="flex flex-col items-center space-y-3">
                            <Avatar className="h-20 w-20">
                                <AvatarImage src={currentUser.image_url} alt={currentUser.name} />
                                <AvatarFallback className="text-lg">
                                    {getInitials(currentUser.name)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="text-center">
                                <h3 className="text-lg font-semibold">{currentUser.name}</h3>
                                <p className="text-sm text-muted-foreground capitalize">
                                    {currentUser.role_literal || currentUser.role}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center space-x-3 rounded-lg border p-3">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <div className="flex-1 space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground">Email</p>
                                    <p className="text-sm">{currentUser.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 rounded-lg border p-3">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                <div className="flex-1 space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground">Teléfono</p>
                                    <p className="text-sm">{currentUser.telp_number || 'No registrado'}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 rounded-lg border p-3">
                                <Shield className="h-4 w-4 text-muted-foreground" />
                                <div className="flex-1 space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground">Estado</p>
                                    <p className="text-sm">
                                        {currentUser.is_verified ? (
                                            <span className="text-green-600">Verificado</span>
                                        ) : (
                                            <span className="text-amber-600">No verificado</span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4 border-t">
                            <Button
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Cerrar
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={handleLogout}
                                loading={isLoggingOut}
                                leftSection={<LogOut className="h-4 w-4" />}
                            >
                                Cerrar Sesión
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8 text-sm text-muted-foreground">
                        No se pudo cargar la información del usuario
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
