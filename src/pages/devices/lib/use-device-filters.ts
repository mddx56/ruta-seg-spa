import type { SortingState } from "@tanstack/react-table";
import { useMemo } from "react";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { rememberingSize, useRememberedPageSize } from "@/components/data-view/use-remembered-table";

export const DEVICE_STATES = ["activos", "inactivos", "todos"] as const;
export type DeviceState = (typeof DEVICE_STATES)[number];

export const SORTABLE_COLUMNS = ["imei", "sim_provider"] as const;
const DIRECTIONS = ["asc", "desc"] as const;

export const PAGE_SIZES = [25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 50;

/** Búsqueda, estado, orden y página viven en la URL: se puede recargar y compartir el enlace. */
export function useDeviceFilters() {
    const { size, remember } = useRememberedPageSize("devices", DEFAULT_PAGE_SIZE, PAGE_SIZES);
    const parsers = useMemo(
        () => ({
                q: parseAsString.withDefault(""),
                page: parseAsInteger.withDefault(1),
                size: parseAsInteger.withDefault(size),
                estado: parseAsStringLiteral(DEVICE_STATES).withDefault("activos"),
                orden: parseAsStringLiteral(SORTABLE_COLUMNS),
                dir: parseAsStringLiteral(DIRECTIONS).withDefault("asc"),
            }),
        [size],
    );
    const [filters, setFilters] = useQueryStates(parsers, { clearOnDefault: true });
    return [filters, rememberingSize(setFilters, remember)] as const;
}

export type DeviceFilters = ReturnType<typeof useDeviceFilters>[0];

const STATE_STATUS: Record<DeviceState, boolean | undefined> = { activos: true, inactivos: false, todos: undefined };

export const statusOf = (estado: DeviceState) => STATE_STATUS[estado];

export const sortingOf = (filters: DeviceFilters): SortingState =>
    filters.orden ? [{ id: filters.orden, desc: filters.dir === "desc" }] : [];
