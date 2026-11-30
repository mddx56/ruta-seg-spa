import type { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";

interface SortableHeaderProps<T> {
    column: Column<T, unknown>;
    title: string;
}

export function SortableHeader<T>({ column, title }: SortableHeaderProps<T>) {
    const sorted = column.getIsSorted();
    const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;

    return (
        <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => column.toggleSorting(sorted === "asc")}>
            {title}
            <Icon className={sorted ? "ml-1.5 h-3.5 w-3.5" : "ml-1.5 h-3.5 w-3.5 opacity-40"} />
        </Button>
    );
}
