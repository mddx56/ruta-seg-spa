import { Pencil, Trash2 } from "lucide-react";

import { RowMenu, type RowMenuItem } from "@/components/data-view/row-menu";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Subtype } from "@/types/models";

export interface SubtypeActions {
    onEdit: (subtype: Subtype) => void;
    onDelete: (subtype: Subtype) => void;
}

export function subtypeMenuItems(subtype: Subtype, actions: SubtypeActions): RowMenuItem[] {
    return [
        { label: "Editar", icon: Pencil, onSelect: () => actions.onEdit(subtype) },
        { label: "Eliminar", icon: Trash2, onSelect: () => actions.onDelete(subtype), destructive: true, separated: true },
    ];
}

export function SubtypeCard({ subtype, typeName, actions }: { subtype: Subtype; typeName: string; actions: SubtypeActions }) {
    return (
        <Card className="space-y-2 p-3">
            <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate font-semibold" title={subtype.name}>{subtype.name}</p>
                <RowMenu items={subtypeMenuItems(subtype, actions)} compact />
            </div>
            <Badge variant="secondary">{typeName}</Badge>
        </Card>
    );
}

export function SubtypeCardSkeleton() {
    return (
        <Card className="space-y-2 p-3">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-20" />
        </Card>
    );
}
