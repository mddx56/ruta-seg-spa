import type { Table as ReactTable } from "@tanstack/react-table";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { ListTable } from "./list-table";
import type { ViewMode } from "./use-view-mode";

const cardListVariants = { hidden: {}, show: { transition: { staggerChildren: 0.035 } } };
const cardVariants = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export const CARD_GRID_CLASS = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

interface DataViewProps<T> {
    table: ReactTable<T>;
    mode: ViewMode;
    isLoading: boolean;
    renderCard: (item: T) => ReactNode;
    cardSkeleton: ReactNode;
    onRowClick?: (item: T) => void;
    empty: ReactNode;
    skeletonCount?: number;
    /** Ocupa el alto disponible y hace scroll por dentro, con encabezado y paginación fijos. */
    fill?: boolean;
}

export function DataView<T>({ table, mode, isLoading, renderCard, cardSkeleton, onRowClick, empty, skeletonCount = 6, fill }: DataViewProps<T>) {
    const rows = table.getRowModel().rows;

    if (!isLoading && rows.length === 0) return <>{empty}</>;

    const cardScroll = cn(fill && "min-h-0 flex-1 overflow-y-auto");

    const cards = isLoading ? (
        <div className={cn(CARD_GRID_CLASS, cardScroll)}>
            {Array.from({ length: skeletonCount }).map((_, index) => (
                <div key={index}>{cardSkeleton}</div>
            ))}
        </div>
    ) : (
        <motion.div className={cn(CARD_GRID_CLASS, "content-start", cardScroll)} variants={cardListVariants} initial="hidden" animate="show">
            {rows.map((row) => (
                <motion.div key={row.id} variants={cardVariants} whileHover={{ y: -3 }} transition={{ duration: 0.25 }}>
                    {renderCard(row.original)}
                </motion.div>
            ))}
        </motion.div>
    );

    const list = (
        <>
            <ListTable table={table} isLoading={isLoading} skeletonCount={skeletonCount} onRowClick={onRowClick} fill={fill} />
            <div className={cn("md:hidden", fill && "flex min-h-0 flex-1 flex-col")}>{cards}</div>
        </>
    );

    return (
        <MotionConfig reducedMotion="user">
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={mode}
                    className={cn(fill && "flex min-h-0 flex-1 flex-col")}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                >
                    {mode === "tarjetas" ? cards : list}
                </motion.div>
            </AnimatePresence>
        </MotionConfig>
    );
}
