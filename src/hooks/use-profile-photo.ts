import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { getErrorMessage } from "@/lib/api-error";
import { InvalidImageError } from "@/lib/image-compression";
import { removeProfilePhoto, uploadProfilePhoto } from "@/services/photo-service";
import { useAuthStore } from "@/stores/auth-store";
import type { UserMeResponse } from "@/types/auth";

export const ME_QUERY_KEY = ["user", "me"] as const;

/** Una sola fuente de verdad: la foto se actualiza en el caché de `/user/me` y en la sesión. */
export function useProfilePhoto() {
    const queryClient = useQueryClient();

    const applyImage = (imageUrl: string) => {
        const { user, setUser } = useAuthStore.getState();
        if (user) setUser({ ...user, image_url: imageUrl });
        queryClient.setQueryData<UserMeResponse>(ME_QUERY_KEY, (current) =>
            current ? { ...current, data: { ...current.data, image_url: imageUrl } } : current,
        );
    };

    const upload = useMutation({
        mutationFn: (file: File) => uploadProfilePhoto(file),
        onSuccess: (imageUrl) => {
            applyImage(imageUrl);
            toast.success("Foto de perfil actualizada.");
        },
        onError: (error) =>
            toast.error(error instanceof InvalidImageError ? error.message : getErrorMessage(error, "No pudimos subir la foto. Inténtalo de nuevo.")),
    });

    const remove = useMutation({
        mutationFn: removeProfilePhoto,
        onSuccess: () => {
            applyImage("");
            toast.success("Foto de perfil eliminada.");
        },
        onError: (error) => toast.error(getErrorMessage(error, "No pudimos eliminar la foto. Inténtalo de nuevo.")),
    });

    return { upload, remove, busy: upload.isPending || remove.isPending };
}
