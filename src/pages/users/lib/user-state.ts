import type { User } from "@/types/schemas";
import type { UserState } from "./use-user-filters";

export function userState(user: User): UserState {
    if (user.status === false) return "deshabilitado";
    return user.is_blocked ? "bloqueado" : "activo";
}

export const STATE_LABELS: Record<UserState, string> = {
    activo: "Activo",
    bloqueado: "Bloqueado",
    deshabilitado: "Deshabilitado",
};

export const ROLE_LABELS: Record<string, string> = {
    user: "Usuario",
    installer: "Instalador",
};
