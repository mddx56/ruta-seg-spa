import { LayoutGrid, List } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ViewMode } from "./use-view-mode";

const OPTIONS = [
    { mode: "lista", label: "Ver como lista", icon: List },
    { mode: "tarjetas", label: "Ver como tarjetas", icon: LayoutGrid },
] as const;

interface ViewToggleProps {
    mode: ViewMode;
    onChange: (mode: ViewMode) => void;
    className?: string;
}

export function ViewToggle({ mode, onChange, className }: ViewToggleProps) {
    return (
        <div className={cn("hidden items-center rounded-md border p-0.5 md:inline-flex", className)} role="group" aria-label="Tipo de vista">
            {OPTIONS.map(({ mode: option, label, icon: Icon }) => (
                <Button
                    key={option}
                    type="button"
                    size="icon"
                    variant={mode === option ? "secondary" : "ghost"}
                    className="h-8 w-8"
                    aria-label={label}
                    aria-pressed={mode === option}
                    title={label}
                    onClick={() => onChange(option)}
                >
                    <Icon className="h-4 w-4" />
                </Button>
            ))}
        </div>
    );
}
