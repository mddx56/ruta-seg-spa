import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import ThemeSwitch from "@/components/theme-switch";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import topNav from "@/data/top-nav";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";
import { userService } from "@/services/user-service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Mail, Phone, Shield, User, ArrowLeft, KeyRound, Pencil } from "lucide-react";
import { Button } from "@/components/custom/button";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useMemo, useState } from "react";
import { UpdateMeModal } from "./components/update-me-modal";
import { ChangePasswordModal } from "./components/change-password-modal";

export default function ProfilePage() {
    const { user, setUser } = useAuthStore();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [editOpen, setEditOpen] = useState(false);
    const [pwdOpen, setPwdOpen] = useState(false);

    const { data: userMeData, isLoading } = useQuery({
        queryKey: ['user', 'me'],
        queryFn: async () => userService.getCurrentUser(),
        staleTime: 1000 * 60 * 5,
    });

    const currentUser = userMeData?.data || user;
    const canRender = useMemo(() => !isLoading && !!currentUser, [isLoading, currentUser]);

    const updateMeMutation = useMutation({
        mutationFn: async (payload: { name: string; username: string; telp_number: string; email: string }) =>
            userService.updateMe(payload),
        onSuccess: (updatedUser: any) => {
            setUser(updatedUser);
            queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
            toast.success("Datos actualizados correctamente.");
            setEditOpen(false);
        },
        onError: (error: any) => {
            toast.error(error?.message || "Algo salió mal.");
        },
    });

    const changePasswordMutation = useMutation({
        mutationFn: async (payload: { current_password: string; new_password: string }) =>
            userService.changeMyPassword(payload),
        onSuccess: () => {
            toast.success("Contraseña actualizada correctamente.");
            setPwdOpen(false);
        },
        onError: (error: any) => {
            toast.error(error?.message || "Algo salió mal.");
        },
    });

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <Layout>
            <LayoutHeader>
                <TopNav links={topNav} />
                <div className="ml-auto flex items-center space-x-4">
                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>

            <LayoutBody className="max-w-4xl mx-auto space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 shrink-0"
                            onClick={() => navigate(-1)}
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight">Mi Perfil</h2>
                            <p className="text-sm text-muted-foreground">
                                Información de tu cuenta
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        {!currentUser?.is_google_user && (
                            <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => setPwdOpen(true)} disabled={!canRender}>
                                <KeyRound className="h-4 w-4 sm:mr-2" />
                                <span className="hidden sm:inline">Cambiar contraseña</span>
                                <span className="sm:hidden ml-2">Contraseña</span>
                            </Button>
                        )}
                        <Button className="flex-1 sm:flex-none" onClick={() => setEditOpen(true)} disabled={!canRender}>
                            <Pencil className="h-4 w-4 sm:mr-2" />
                            <span className="hidden sm:inline">Editar</span>
                            <span className="sm:hidden ml-2">Editar</span>
                        </Button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : currentUser ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Avatar & Name Card */}
                        <Card className="shadow-sm border">
                            <CardContent className="p-6 sm:p-8">
                                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                                    <Avatar className="h-24 w-24 sm:h-28 sm:w-28 ring-2 ring-primary/10 ring-offset-2 ring-offset-background">
                                        <AvatarImage src={currentUser.image_url} alt={currentUser.name} />
                                        <AvatarFallback className="text-3xl font-bold bg-primary/10 text-primary">
                                            {getInitials(currentUser.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-2 flex-1 mt-2 sm:mt-2">
                                        <div>
                                            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{currentUser.name}</h3>
                                            <p className="text-sm sm:text-base text-muted-foreground">{currentUser.email}</p>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary capitalize">
                                            <Shield className="h-3.5 w-3.5" />
                                            {currentUser.role_literal || currentUser.role}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Info Cards */}
                        <div className="grid gap-4 md:grid-cols-2">
                            <Card className="shadow-sm border">
                                <CardHeader className="pb-3 border-b border-border/50">
                                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Mail className="h-4 w-4" />
                                        Correo Electrónico
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <p className="text-base font-medium break-all">{currentUser.email}</p>
                                </CardContent>
                            </Card>

                            <Card className="shadow-sm border">
                                <CardHeader className="pb-3 border-b border-border/50">
                                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Phone className="h-4 w-4" />
                                        Teléfono
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <p className="text-base font-medium">
                                        {currentUser.telp_number || 'No registrado'}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card className="shadow-sm border">
                                <CardHeader className="pb-3 border-b border-border/50">
                                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <User className="h-4 w-4" />
                                        Nombre de Usuario
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <p className="text-base font-medium">
                                        {currentUser.username || 'No configurado'}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card className="shadow-sm border">
                                <CardHeader className="pb-3 border-b border-border/50">
                                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Shield className="h-4 w-4" />
                                        Estado de Verificación
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <p className="text-base font-medium">
                                        {currentUser.is_verified ? (
                                            <span className="inline-flex items-center gap-1.5 text-green-600 font-semibold bg-green-50 px-2 py-0.5 rounded-md dark:bg-green-500/10">
                                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                                Verificado
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-md dark:bg-amber-500/10">
                                                <span className="h-2 w-2 rounded-full bg-amber-500" />
                                                No verificado
                                            </span>
                                        )}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                ) : (
                    <Card className="shadow-sm border">
                        <CardContent className="py-12 text-center text-muted-foreground">
                            No se pudo cargar la información del usuario.
                        </CardContent>
                    </Card>
                )}

                {currentUser && (
                    <>
                        <UpdateMeModal
                            isOpen={editOpen}
                            onClose={() => setEditOpen(false)}
                            user={currentUser as any}
                            loading={updateMeMutation.isPending}
                            onConfirm={async (payload) => {
                                // No enviamos image_url (siempre null en backend)
                                updateMeMutation.mutate(payload);
                            }}
                        />
                        {!currentUser?.is_google_user && (
                            <ChangePasswordModal
                                isOpen={pwdOpen}
                                onClose={() => setPwdOpen(false)}
                                loading={changePasswordMutation.isPending}
                                onConfirm={async (payload) => {
                                    changePasswordMutation.mutate(payload);
                                }}
                            />
                        )}
                    </>
                )}
            </LayoutBody>
        </Layout>
    );
}
