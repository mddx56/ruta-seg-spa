import { useMemo } from "react";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";

import type { InstallationListParams } from "@/services/device-installation-service";
import { INSTALLATION_STATUSES } from "@/types/installations";
import { rememberingSize, useRememberedPageSize } from "@/components/data-view/use-remembered-table";

export const PAGE_SIZES = [25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 50;

/** Búsqueda, estado, página y la instalación abierta viven en la URL: se puede recargar y compartir. */
export function useInstallationFilters() {
    const { size, remember } = useRememberedPageSize("installations", DEFAULT_PAGE_SIZE, PAGE_SIZES);
    const parsers = useMemo(
        () => ({
                q: parseAsString.withDefault(""),
                page: parseAsInteger.withDefault(1),
                size: parseAsInteger.withDefault(size),
                estado: parseAsStringLiteral(INSTALLATION_STATUSES),
                ver: parseAsString,
                instalar: parseAsString,
            }),
        [size],
    );
    const [filters, setFilters] = useQueryStates(parsers, { clearOnDefault: true });
    return [filters, rememberingSize(setFilters, remember)] as const;
}

export type InstallationFilters = ReturnType<typeof useInstallationFilters>[0];

export function toListParams(filters: InstallationFilters): InstallationListParams {
    return {
        page: filters.page,
        perPage: filters.size,
        search: filters.q || undefined,
        status: filters.estado ?? undefined,
    };
}
