import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { getErrorMessage } from "@/lib/api-error";
import { authService } from "@/services/auth-service";

const SESSIONS_KEY = ["auth", "sessions"] as const;
const REFRESH_TOKEN_KEY = "auth_refresh_token";

export function useSessions() {
    const queryClient = useQueryClient();

    const sessions = useQuery({
        queryKey: SESSIONS_KEY,
        queryFn: async () => (await authService.getSessions()).data,
    });

    const closeOthers = useMutation({
        mutationFn: () => authService.logoutOtherSessions(localStorage.getItem(REFRESH_TOKEN_KEY) ?? ""),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });
            toast.success("Cerraste las demás sesiones.");
        },
        onError: (error) => toast.error(getErrorMessage(error, "No pudimos cerrar las demás sesiones.")),
    });

    return { sessions, closeOthers };
}
