import type { OnChangeFn, PaginationState, SortingState, Updater, VisibilityState } from "@tanstack/react-table";

import type { Pagination } from "@/types/pagination";

export interface ServerPagination {
    data?: Pagination;
    sizes: readonly number[];
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
}

const FALLBACK_PAGE_SIZE = 10;

/** Traduce la paginación del servidor al estado que espera react-table (`manualPagination`). */
export function serverPaginationOptions(pagination?: ServerPagination) {
    if (!pagination) return { manualPagination: false as const };

    const state: PaginationState = {
        pageIndex: (pagination.data?.page ?? 1) - 1,
        pageSize: pagination.data?.per_page ?? pagination.sizes[0] ?? FALLBACK_PAGE_SIZE,
    };

    const onPaginationChange = (updater: Updater<PaginationState>) => {
        const next = typeof updater === "function" ? updater(state) : updater;
        if (next.pageSize !== state.pageSize) pagination.onSizeChange(next.pageSize);
        else if (next.pageIndex !== state.pageIndex) pagination.onPageChange(next.pageIndex + 1);
    };

    return {
        manualPagination: true as const,
        pageCount: Math.max(pagination.data?.max_page ?? 1, 1),
        state: { pagination: state },
        onPaginationChange,
    };
}

export interface ServerSort {
    sorting: SortingState;
    onSortingChange: (sorting: SortingState) => void;
}

export interface ColumnVisibilityControl {
    state: VisibilityState;
    onChange: OnChangeFn<VisibilityState>;
}

/** Opciones de react-table para una tabla cuyo orden, paginación y columnas visibles se guardan fuera de ella. */
export function serverTableOptions(pagination?: ServerPagination, sort?: ServerSort, visibility?: ColumnVisibilityControl) {
    const paged = serverPaginationOptions(pagination);
    const state = {
        ...("state" in paged ? paged.state : {}),
        ...(sort ? { sorting: sort.sorting } : {}),
        ...(visibility ? { columnVisibility: visibility.state } : {}),
    };

    return {
        ...paged,
        ...(sort
            ? {
                manualSorting: true as const,
                onSortingChange: (updater: Updater<SortingState>) =>
                    sort.onSortingChange(typeof updater === "function" ? updater(sort.sorting) : updater),
            }
            : {}),
        ...(visibility ? { onColumnVisibilityChange: visibility.onChange } : {}),
        state,
    };
}
