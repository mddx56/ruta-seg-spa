import type { OnChangeFn, VisibilityState } from "@tanstack/react-table";
import { useMemo } from "react";

import { usePreferences } from "@/stores/preferences-store";

/** Filas por página: lo último que eligió la persona en esa tabla, si sigue siendo una opción válida. */
export function useRememberedPageSize(table: string, fallback: number, allowed: readonly number[]) {
    const stored = usePreferences((state) => state.pageSizes[table]);
    const remember = usePreferences((state) => state.setPageSize);

    return {
        size: stored !== undefined && allowed.includes(stored) ? stored : fallback,
        remember: (size: number) => remember(table, size),
    };
}

/** Envuelve el setter de filtros de la URL para que, al cambiar `size`, también se recuerde. */
export function rememberingSize<Args extends unknown[], Result>(
    set: (...args: Args) => Result,
    remember: (size: number) => void,
) {
    return (...args: Args): Result => {
        const [changes] = args;
        if (changes && typeof changes === "object" && "size" in changes) {
            const { size } = changes as { size: unknown };
            if (typeof size === "number") remember(size);
        }
        return set(...args);
    };
}

/** Columnas visibles de una tabla, guardadas por tabla; listas para pasarlas a `useReactTable`. */
export function usePersistedColumnVisibility(table: string) {
    const state = usePreferences((current) => current.columnVisibility[table]);
    const save = usePreferences((current) => current.setColumnVisibility);
    const visibility = useMemo<VisibilityState>(() => state ?? {}, [state]);

    const onChange: OnChangeFn<VisibilityState> = (updater) =>
        save(table, typeof updater === "function" ? updater(visibility) : updater);

    return { state: visibility, onChange };
}
