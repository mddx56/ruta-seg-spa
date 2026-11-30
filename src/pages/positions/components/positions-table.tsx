import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import type { ReactNode } from "react";

import { DataPagination } from "@/components/data-view/data-pagination";
import { DataView } from "@/components/data-view/data-view";
import type { NumberedPosition } from "@/types/positions";
import { PositionCard, PositionCardSkeleton } from "./position-card";
import { positionColumns } from "./position-columns";

const NO_POSITIONS: NumberedPosition[] = [];
const PAGE_SIZES = [25, 50, 100] as const;

interface PositionsTableProps {
    positions?: NumberedPosition[];
    isLoading: boolean;
    empty: ReactNode;
    onOpen: (position: NumberedPosition) => void;
}

export function PositionsTable({ positions = NO_POSITIONS, isLoading, empty, onOpen }: PositionsTableProps) {
    const table = useReactTable({
        data: positions,
        columns: positionColumns,
        getRowId: (position) => String(position.order),
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageIndex: 0, pageSize: PAGE_SIZES[0] } },
    });

    return (
        <div className="flex min-h-[360px] flex-1 flex-col gap-3">
            <DataView
                fill
                table={table}
                mode="lista"
                isLoading={isLoading}
                onRowClick={onOpen}
                empty={empty}
                cardSkeleton={<PositionCardSkeleton />}
                renderCard={(position) => <PositionCard position={position} onOpen={onOpen} />}
            />
            {positions.length > 0 && <DataPagination table={table} total={positions.length} pageSizes={PAGE_SIZES} />}
        </div>
    );
}
