import { flexRender, type Table as ReactTable } from "@tanstack/react-table";
import { motion } from "motion/react";

import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const MotionRow = motion.create(TableRow);
const MAX_STAGGERED_ROWS = 10;

interface ListTableProps<T> {
    table: ReactTable<T>;
    isLoading: boolean;
    skeletonCount: number;
    onRowClick?: (item: T) => void;
    /** El scroll vive dentro de la tabla (encabezado fijo) en vez de en la página. */
    fill?: boolean;
}

export function ListTable<T>({ table, isLoading, skeletonCount, onRowClick, fill }: ListTableProps<T>) {
    const rows = table.getRowModel().rows;
    const columnCount = table.getVisibleLeafColumns().length;

    return (
        <div className={cn("hidden rounded-md border md:block", fill && "min-h-0 flex-1 overflow-hidden")}>
            <Table containerClassName={fill ? "h-full" : undefined}>
                <TableHeader className="sticky top-0 z-10 bg-muted/90 backdrop-blur">
                    {table.getHeaderGroups().map((group) => (
                        <TableRow key={group.id} className="h-12 hover:bg-transparent">
                            {group.headers.map((header) => (
                                <TableHead key={header.id} className={header.column.columnDef.meta?.className}>
                                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                </TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {isLoading
                        ? Array.from({ length: skeletonCount }).map((_, index) => (
                            <TableRow key={index}>
                                {Array.from({ length: columnCount }).map((__, cell) => (
                                    <TableCell key={cell}>
                                        <Skeleton className="h-8 w-full max-w-[160px]" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                        : rows.map((row, index) => (
                            <MotionRow
                                key={row.id}
                                className={cn("h-16", onRowClick && "cursor-pointer")}
                                onClick={() => onRowClick?.(row.original)}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: Math.min(index, MAX_STAGGERED_ROWS) * 0.025 }}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                            </MotionRow>
                        ))}
                </TableBody>
            </Table>
        </div>
    );
}
