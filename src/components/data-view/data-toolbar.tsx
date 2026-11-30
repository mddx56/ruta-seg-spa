import { RefreshCw } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DataToolbarProps {
    children: ReactNode;
    onRefresh?: () => void;
    isRefreshing?: boolean;
}

/** Una sola barra con borde: la búsqueda y los filtros a la izquierda, las acciones a la derecha, separadas por líneas. */
export function DataToolbar({ children, onRefresh, isRefreshing }: DataToolbarProps) {
    return (
        <div className="flex min-h-11 flex-wrap items-stretch overflow-hidden rounded-lg border bg-card">
            {children}
            {onRefresh && (
                <ToolbarButton aria-label="Actualizar" title="Actualizar" onClick={onRefresh} className="px-3">
                    <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
                </ToolbarButton>
            )}
        </div>
    );
}

interface ToolbarSectionProps {
    children: ReactNode;
    /** Ocupa el espacio sobrante (la búsqueda). */
    grow?: boolean;
    className?: string;
}

export function ToolbarSection({ children, grow, className }: ToolbarSectionProps) {
    return (
        <div className={cn("flex items-center border-l px-2 first:border-l-0", grow && "min-w-[220px] flex-1", className)}>
            {children}
        </div>
    );
}

export function ToolbarButton({ className, variant = "ghost", ...props }: ComponentProps<typeof Button>) {
    return <Button variant={variant} className={cn("h-auto self-stretch rounded-none border-l px-4 font-medium", className)} {...props} />;
}
