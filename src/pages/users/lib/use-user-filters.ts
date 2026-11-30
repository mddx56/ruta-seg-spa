import { useMemo } from "react";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";

import { USER_ROLES, type UserListParams } from "@/services/user-service";
import { rememberingSize, useRememberedPageSize } from "@/components/data-view/use-remembered-table";

export const USER_STATES = ["activo", "bloqueado", "deshabilitado"] as const;
export type UserState = (typeof USER_STATES)[number];

export const PAGE_SIZES = [25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 50;

/** Búsqueda, filtros y página viven en la URL: se puede recargar y compartir el enlace. */
export function useUserFilters() {
    const { size, remember } = useRememberedPageSize("users", DEFAULT_PAGE_SIZE, PAGE_SIZES);
    const parsers = useMemo(
        () => ({
                q: parseAsString.withDefault(""),
                page: parseAsInteger.withDefault(1),
                size: parseAsInteger.withDefault(size),
                rol: parseAsStringLiteral(USER_ROLES),
                estado: parseAsStringLiteral(USER_STATES),
            }),
        [size],
    );
    const [filters, setFilters] = useQueryStates(parsers, { clearOnDefault: true });
    return [filters, rememberingSize(setFilters, remember)] as const;
}

export type UserFilters = ReturnType<typeof useUserFilters>[0];

const STATE_PARAMS: Record<UserState, Pick<UserListParams, "blocked" | "disabled">> = {
    activo: { blocked: false, disabled: false },
    bloqueado: { blocked: true },
    deshabilitado: { disabled: true },
};

export function toListParams(filters: UserFilters): UserListParams {
    return {
        page: filters.page,
        perPage: filters.size,
        search: filters.q || undefined,
        role: filters.rol ?? undefined,
        ...(filters.estado ? STATE_PARAMS[filters.estado] : {}),
    };
}
