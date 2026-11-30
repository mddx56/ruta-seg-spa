import { format } from "date-fns";
import { es } from "date-fns/locale";
import { KeyRound, MonitorSmartphone } from "lucide-react";
import { useState } from "react";

import { AlertModal } from "@/components/custom/alert-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useSessions } from "@/hooks/use-sessions";

interface ProfileSecurityCardProps {
    isGoogleUser: boolean;
    onChangePassword: () => void;
}

export function ProfileSecurityCard({ isGoogleUser, onChangePassword }: ProfileSecurityCardProps) {
    const { sessions, closeOthers } = useSessions();
    const [confirmOpen, setConfirmOpen] = useState(false);

    const active = sessions.data?.active_sessions ?? 0;
    const lastLogin = sessions.data?.last_login_at;
    const others = Math.max(active - 1, 0);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Seguridad</CardTitle>
                <CardDescription>Controla cómo entras a tu cuenta y dónde está abierta.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                        <p className="text-sm font-medium">Contraseña</p>
                        <p className="text-xs text-muted-foreground">
                            {isGoogleUser ? "Tu cuenta usa Google para iniciar sesión, no tiene contraseña propia." : "Cámbiala cuando lo necesites."}
                        </p>
                    </div>
                    {!isGoogleUser && (
                        <Button variant="outline" onClick={onChangePassword}>
                            <KeyRound className="mr-2 h-4 w-4" /> Cambiar contraseña
                        </Button>
                    )}
                </div>

                <Separator />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <div className="rounded-md bg-muted p-2 text-muted-foreground">
                            <MonitorSmartphone className="h-4 w-4" />
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-sm font-medium">Sesiones abiertas</p>
                            {sessions.isLoading ? (
                                <Skeleton className="h-4 w-48" />
                            ) : (
                                <p className="text-xs text-muted-foreground">
                                    {active} {active === 1 ? "sesión" : "sesiones"}
                                    {lastLogin ? ` · último inicio: ${format(new Date(lastLogin), "dd MMM yyyy, HH:mm", { locale: es })}` : ""}
                                </p>
                            )}
                        </div>
                    </div>
                    <Button variant="outline" disabled={others === 0 || closeOthers.isPending} onClick={() => setConfirmOpen(true)}>
                        Cerrar las demás sesiones
                    </Button>
                </div>
            </CardContent>

            <AlertModal
                isOpen={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={() => closeOthers.mutate(undefined, { onSettled: () => setConfirmOpen(false) })}
                loading={closeOthers.isPending}
                title="¿Cerrar las demás sesiones?"
                description="Se cerrará tu cuenta en tus otros dispositivos. En esta seguirás conectado. Los otros equipos pueden tardar hasta 4 horas en salir."
                confirmLabel="Cerrar sesiones"
            />
        </Card>
    );
}
