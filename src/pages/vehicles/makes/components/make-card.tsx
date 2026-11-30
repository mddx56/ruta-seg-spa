import { Pencil, Trash2 } from "lucide-react";

import { RowMenu, type RowMenuItem } from "@/components/data-view/row-menu";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Make } from "@/types/makes";

export interface MakeActions {
    onEdit: (make: Make) => void;
    onDelete: (make: Make) => void;
}

export function makeMenuItems(make: Make, actions: MakeActions): RowMenuItem[] {
    return [
        { label: "Editar", icon: Pencil, onSelect: () => actions.onEdit(make) },
        { label: "Eliminar", icon: Trash2, onSelect: () => actions.onDelete(make), destructive: true, separated: true },
    ];
}

export function MakeCard({ make, actions }: { make: Make; actions: MakeActions }) {
    return (
        <Card className="flex items-center justify-between gap-2 p-3">
            <p className="min-w-0 truncate font-semibold uppercase" title={make.name}>{make.name}</p>
            <RowMenu items={makeMenuItems(make, actions)} compact />
        </Card>
    );
}

export function MakeCardSkeleton() {
    return (
        <Card className="p-3">
            <Skeleton className="h-5 w-32" />
        </Card>
    );
}
