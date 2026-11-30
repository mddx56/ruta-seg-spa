import { X } from "lucide-react";

import { SearchInput } from "@/components/data-view/search-input";
import { SegmentedFilter } from "@/components/data-view/segmented-filter";
import { Button } from "@/components/ui/button";
import type { InstallationFilters } from "../lib/use-installation-filters";

const ALL = "all";

const STATUS_OPTIONS = [
    { value: ALL, label: "Todas" },
    { value: "active", label: "Activas" },
    { value: "removed", label: "Retiradas" },
] as const;

interface InstallationToolbarProps {
    filters: InstallationFilters;
    onChange: (changes: Partial<Record<keyof InstallationFilters, unknown>>) => void;
    total?: number;
}

export function InstallationToolbar({ filters, onChange, total }: InstallationToolbarProps) {
    const hasFilters = !!(filters.q || filters.estado);

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                    value={filters.q}
                    onSearch={(value) => onChange({ q: value || null, page: 1 })}
                    placeholder="Buscar por IMEI, placa, chasis o dueño"
                    label="Buscar instalaciones"
                />
                <SegmentedFilter
                    label="Filtrar por estado"
                    options={STATUS_OPTIONS}
                    value={filters.estado ?? ALL}
                    onChange={(value) => onChange({ estado: value === ALL ? null : value, page: 1 })}
                />
                {hasFilters && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ q: null, estado: null, page: 1 })}>
                        <X className="mr-1 h-4 w-4" /> Limpiar
                    </Button>
                )}
            </div>
            {total !== undefined && (
                <p className="text-sm text-muted-foreground">
                    {total} {total === 1 ? "instalación" : "instalaciones"}
                </p>
            )}
        </div>
    );
}
