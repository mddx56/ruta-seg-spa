import { MoreHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Fragment } from "react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface RowMenuItem {
    label: string;
    icon: LucideIcon;
    onSelect: () => void;
    destructive?: boolean;
    /** Las opciones ocultas no se dibujan (por ejemplo, las que solo ve un administrador). */
    hidden?: boolean;
    /** Línea separadora antes de esta opción. */
    separated?: boolean;
}

interface RowMenuProps {
    items: RowMenuItem[];
    compact?: boolean;
}

/** Menú de "…" de cada fila: concentra las acciones para que la tabla quede limpia. */
export function RowMenu({ items, compact }: RowMenuProps) {
    const visible = items.filter((item) => !item.hidden);
    if (visible.length === 0) return null;

    return (
        <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className={cn(compact && "h-7 w-7")} aria-label="Más acciones">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {visible.map(({ label, icon: Icon, onSelect, destructive, separated }) => (
                        <Fragment key={label}>
                            {separated && <DropdownMenuSeparator />}
                            <DropdownMenuItem onClick={onSelect} className={cn(destructive && "text-destructive focus:text-destructive")}>
                                <Icon className="mr-2 h-4 w-4" /> {label}
                            </DropdownMenuItem>
                        </Fragment>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
