import {
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type PaginationState,
    type Updater,
} from "@tanstack/react-table";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { DataPagination } from "./data-pagination";
import { DataView } from "./data-view";
import { usePersistedColumnVisibility, useRememberedPageSize } from "./use-remembered-table";
import type { ViewMode } from "./use-view-mode";

const DEFAULT_SIZES = [25, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 50;

interface ClientCollectionProps<T> {
    /** Identifica la tabla para recordar sus filas por página y sus columnas visibles. */
    tableId: string;
    data?: T[];
    columns: ColumnDef<T>[];
    getRowId: (item: T) => string;
    mode: ViewMode;
    isLoading: boolean;
    isFetching?: boolean;
    renderCard: (item: T) => ReactNode;
    cardSkeleton: ReactNode;
    onRowClick?: (item: T) => void;
    empty: ReactNode;
    /** Texto escrito en la barra de búsqueda; se compara contra `searchText`. */
    search?: string;
    searchText?: (item: T) => string;
    pageSizes?: readonly number[];
}

const NO_ITEMS: never[] = [];

/** Tabla de catálogos pequeños: toda la lista llega del servidor y el orden, la búsqueda y las páginas se resuelven aquí. */
export function ClientCollection<T>({
    tableId,
    data,
    columns,
    getRowId,
    mode,
    isLoading,
    isFetching,
    renderCard,
    cardSkeleton,
    onRowClick,
    empty,
    search = "",
    searchText,
    pageSizes = DEFAULT_SIZES,
}: ClientCollectionProps<T>) {
    const items = data ?? (NO_ITEMS as T[]);
    const { size, remember } = useRememberedPageSize(tableId, DEFAULT_PAGE_SIZE, pageSizes);
    const visibility = usePersistedColumnVisibility(tableId);
    const [pageIndex, setPageIndex] = useState(0);
    const term = search.trim();

    useEffect(() => setPageIndex(0), [term]);

    const pagination: PaginationState = { pageIndex, pageSize: size };
    const changePagination = (updater: Updater<PaginationState>) => {
        const next = typeof updater === "function" ? updater(pagination) : updater;
        if (next.pageSize !== size) remember(next.pageSize);
        setPageIndex(next.pageSize !== size ? 0 : next.pageIndex);
    };

    const globalFilterFn = useMemo(
        () => (searchText ? (row: { original: T }, _columnId: string, term: string) => searchText(row.original).toLowerCase().includes(term.toLowerCase()) : undefined),
        [searchText],
    );

    const table = useReactTable({
        data: items,
        columns,
        getRowId,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        globalFilterFn,
        state: { globalFilter: term, columnVisibility: visibility.state, pagination },
        onColumnVisibilityChange: visibility.onChange,
        onPaginationChange: changePagination,
    });

    const total = table.getFilteredRowModel().rows.length;

    return (
        <div className={cn("flex min-h-[360px] flex-1 flex-col gap-3 transition-opacity", isFetching && !isLoading && "opacity-70")}>
            <DataView
                fill
                table={table}
                mode={mode}
                isLoading={isLoading}
                onRowClick={onRowClick}
                empty={empty}
                cardSkeleton={cardSkeleton}
                renderCard={renderCard}
            />
            {total > 0 && <DataPagination table={table} total={total} pageSizes={pageSizes} />}
        </div>
    );
}
