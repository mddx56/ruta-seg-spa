import { Pencil, Trash2 } from "lucide-react";

import { RowMenu, type RowMenuItem } from "@/components/data-view/row-menu";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Color } from "@/types/models";

const FALLBACK_HEX = "#e5e7eb";

export interface ColorActions {
    onEdit: (color: Color) => void;
    onDelete: (color: Color) => void;
}

export function colorMenuItems(color: Color, actions: ColorActions): RowMenuItem[] {
    return [
        { label: "Editar", icon: Pencil, onSelect: () => actions.onEdit(color) },
        { label: "Eliminar", icon: Trash2, onSelect: () => actions.onDelete(color), destructive: true, separated: true },
    ];
}

export function ColorSwatch({ hex, className }: { hex?: string; className?: string }) {
    return <span className={className ?? "h-5 w-5 shrink-0 rounded-full border"} style={{ backgroundColor: hex || FALLBACK_HEX }} />;
}

export function ColorCard({ color, actions }: { color: Color; actions: ColorActions }) {
    return (
        <Card className="overflow-hidden">
            <ColorSwatch hex={color.hex} className="block h-16 w-full border-b" />
            <div className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{color.name}</p>
                    <p className="text-xs uppercase text-muted-foreground">{color.hex ?? "Sin código"}</p>
                </div>
                <RowMenu items={colorMenuItems(color, actions)} compact />
            </div>
        </Card>
    );
}

export function ColorCardSkeleton() {
    return (
        <Card className="overflow-hidden">
            <Skeleton className="h-16 w-full rounded-none" />
            <div className="space-y-2 p-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
            </div>
        </Card>
    );
}
