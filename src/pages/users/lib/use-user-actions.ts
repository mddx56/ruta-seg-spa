import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { getErrorMessage } from "@/lib/api-error";
import { userService } from "@/services/user-service";
import type { User, UserFormValues } from "@/types/schemas";

/** Mutaciones de usuarios: refrescan las listas y avisan el resultado en un solo lugar. */
export function useUserActions() {
    const queryClient = useQueryClient();
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["users"] });
    const notifyError = (error: unknown) => toast.error(getErrorMessage(error));

    // Sin onError: el formulario decide si marca un campo o muestra el aviso.
    const save = useMutation({
        mutationFn: ({ user, values }: { user?: User; values: UserFormValues }) =>
            user ? userService.updateUser(user.id, values) : userService.createUser(values),
        onSuccess: (_result, { user }) => {
            refresh();
            toast.success(user ? "Usuario actualizado." : "Usuario creado.");
        },
    });

    const toggleStatus = useMutation({
        mutationFn: (user: User) => userService.toggleUserStatus(user.id),
        onSuccess: (_result, user) => {
            refresh();
            toast.success(user.status === false ? "Usuario habilitado." : "Usuario deshabilitado.");
        },
        onError: notifyError,
    });

    const setBlocked = useMutation({
        mutationFn: ({ user, blocked }: { user: User; blocked: boolean }) => userService.setUserBlocked(user.id, blocked),
        onSuccess: (_result, { blocked }) => {
            refresh();
            toast.success(blocked ? "Usuario bloqueado." : "Usuario desbloqueado.");
        },
        onError: notifyError,
    });

    const resetPassword = useMutation({
        mutationFn: ({ user, newPassword }: { user: User; newPassword: string }) =>
            userService.adminResetPassword(user.id, { new_password: newPassword }),
        onSuccess: () => toast.success("Contraseña reseteada correctamente."),
        onError: notifyError,
    });

    return { save, toggleStatus, setBlocked, resetPassword };
}
