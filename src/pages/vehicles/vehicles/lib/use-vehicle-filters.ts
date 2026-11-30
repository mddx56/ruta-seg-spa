import { useMemo } from "react";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { rememberingSize, useRememberedPageSize } from "@/components/data-view/use-remembered-table";

export const GPS_FILTERS = ["con", "sin"] as const;
export const PAGE_SIZES = [10, 20, 50] as const;

/** Búsqueda, filtros y página viven en la URL: se puede recargar y compartir el enlace. */
export function useVehicleFilters() {
    const { size, remember } = useRememberedPageSize("vehicles", PAGE_SIZES[0], PAGE_SIZES);
    const parsers = useMemo(
        () => ({
                q: parseAsString.withDefault(""),
                page: parseAsInteger.withDefault(1),
                size: parseAsInteger.withDefault(size),
                gps: parseAsStringLiteral(GPS_FILTERS),
                type: parseAsString,
                make: parseAsString,
            }),
        [size],
    );
    const [filters, setFilters] = useQueryStates(parsers, { clearOnDefault: true });
    return [filters, rememberingSize(setFilters, remember)] as const;
}

export type VehicleFilters = ReturnType<typeof useVehicleFilters>[0];
