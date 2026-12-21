import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { UserX } from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";

import { EmptyState } from "@/components/data-view/empty-state";
import { Layout, LayoutBody } from "@/components/custom/layout";
import { ME_QUERY_KEY } from "@/hooks/use-profile-photo";
import { getErrorMessage } from "@/lib/api-error";
import { userService } from "@/services/user-service";
import { useAuthStore } from "@/stores/auth-store";
import { ChangePasswordModal, type ChangePasswordPayload } from "./components/change-password-modal";
import { ProfileSkeleton, ProfileSummaryCard } from "./components/profile-cards";
import { ProfileDetailsCard, type UpdateMePayload } from "./components/profile-details-card";
import { ProfileSecurityCard } from "./components/profile-security-card";
import { ProfilePreferencesCard } from "./components/profile-preferences-card";
import { ProfileSpeedLimitCard } from "./components/profile-speed-limit-card";
import { ProfileVehiclesCard } from "./components/profile-vehicles-card";
import { AppHeader } from "@/components/app-header";

const FIVE_MINUTES = 5 * 60 * 1000;

export default function ProfilePage() {
    const queryClient = useQueryClient();
    const sessionUser = useAuthStore((state) => state.user);
    const [passwordOpen, setPasswordOpen] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ME_QUERY_KEY,
        queryFn: () => userService.getCurrentUser(),
        staleTime: FIVE_MINUTES,
    });

    const user = data?.data ?? sessionUser;

    const updateMe = useMutation({
        mutationFn: (payload: UpdateMePayload) => userService.updateMe(payload),
        onSuccess: (updated) => {
            const { user: current, setUser } = useAuthStore.getState();
            if (current) setUser({ ...current, ...updated });
            queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
            toast.success("Datos actualizados correctamente.");
        },
        onError: (error) => toast.error(getErrorMessage(error, (error as Error).message)),
    });

    const changePassword = useMutation({
        mutationFn: (payload: ChangePasswordPayload) => userService.changeMyPassword(payload),
        onSuccess: () => {
            toast.success("Contraseña actualizada correctamente.");
            setPasswordOpen(false);
        },
        onError: (error) => toast.error(getErrorMessage(error, (error as Error).message)),
    });

    return (
        <Layout>
            <AppHeader />

            <LayoutBody className="space-y-6">
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-1">
                    <h2 className="text-3xl font-bold tracking-tight">Mi perfil</h2>
                    <p className="text-sm text-muted-foreground">Tu foto, tus datos y la seguridad de tu cuenta.</p>
                </motion.div>

                {isLoading && !user ? (
                    <ProfileSkeleton />
                ) : user ? (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.1 }}
                        className="grid items-start gap-6 lg:grid-cols-[320px_1fr]"
                    >
                        <ProfileSummaryCard user={user} />
                        <div className="space-y-6">
                            <ProfileDetailsCard user={user} onSave={(payload) => updateMe.mutateAsync(payload)} />
                            {user.role === "user" && <ProfileVehiclesCard />}
                            {user.role === "user" && <ProfileSpeedLimitCard />}
                            {user.role === "user" && <ProfilePreferencesCard />}
                            <ProfileSecurityCard isGoogleUser={!!user.is_google_user} onChangePassword={() => setPasswordOpen(true)} />
                        </div>
                    </motion.div>
                ) : (
                    <EmptyState icon={UserX} title="No pudimos cargar tu perfil" description="Recarga la página o vuelve a iniciar sesión." />
                )}

                {user && (
                    <>
                        <ChangePasswordModal
                            isOpen={passwordOpen}
                            onClose={() => setPasswordOpen(false)}
                            loading={changePassword.isPending}
                            onConfirm={(payload) => changePassword.mutate(payload)}
                        />
                    </>
                )}
            </LayoutBody>
        </Layout>
    );
}
