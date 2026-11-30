import { Plus } from "lucide-react";

import { SearchableSelect } from "@/components/common/searchable-select";
import { DataToolbar, ToolbarButton, ToolbarSection } from "@/components/data-view/data-toolbar";
import { SearchInput } from "@/components/data-view/search-input";
import { SegmentedFilter } from "@/components/data-view/segmented-filter";
import type { ViewMode } from "@/components/data-view/use-view-mode";
import { ViewToggle } from "@/components/data-view/view-toggle";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { VehicleFilters } from "../lib/use-vehicle-filters";

const ALL = "all";

const GPS_OPTIONS = [
    { value: ALL, label: "Todos" },
    { value: "con", label: "Con GPS" },
    { value: "sin", label: "Sin GPS" },
] as const;

interface VehicleToolbarProps {
    filters: VehicleFilters;
    onChange: (changes: Partial<Record<keyof VehicleFilters, unknown>>) => void;
    types: Array<{ id: string; name: string }>;
    makes: Array<{ id: string; name: string }>;
    total?: number;
    mode: ViewMode;
    onModeChange: (mode: ViewMode) => void;
    onAdd: () => void;
    onRefresh: () => void;
    isRefreshing: boolean;
}

export function VehicleToolbar({ filters, onChange, types, makes, total, mode, onModeChange, onAdd, onRefresh, isRefreshing }: VehicleToolbarProps) {
    return (
        <DataToolbar onRefresh={onRefresh} isRefreshing={isRefreshing}>
            <ToolbarSection grow>
                <SearchInput
                    bare
                    value={filters.q}
                    onSearch={(value) => onChange({ q: value || null, page: 1 })}
                    placeholder="Buscar por placa, chasis, dueño, marca o modelo"
                    label="Buscar vehículos"
                />
            </ToolbarSection>

            <ToolbarSection>
                <SegmentedFilter
                    label="Filtrar por GPS"
                    options={GPS_OPTIONS}
                    value={filters.gps ?? ALL}
                    onChange={(option) => onChange({ gps: option === ALL ? null : option, page: 1 })}
                />
            </ToolbarSection>

            <ToolbarSection>
                <Select value={filters.type ?? ALL} onValueChange={(value) => onChange({ type: value === ALL ? null : value, page: 1 })}>
                    <SelectTrigger className="h-9 w-[160px] border-0 shadow-none focus:ring-0">
                        <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>Todos los tipos</SelectItem>
                        {types.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                                {type.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <div className="w-[180px]">
                    <SearchableSelect
                        className="h-9 border-0 shadow-none"
                        options={makes.map((make) => ({ value: make.id, label: make.name }))}
                        value={filters.make ?? ""}
                        onChange={(value) => onChange({ make: value || null, page: 1 })}
                        placeholder="Todas las marcas"
                        searchPlaceholder="Buscar marca…"
                    />
                </div>
            </ToolbarSection>

            {total !== undefined && (
                <ToolbarSection className="hidden px-4 text-sm text-muted-foreground lg:flex">
                    {total} {total === 1 ? "vehículo" : "vehículos"}
                </ToolbarSection>
            )}

            <ToolbarSection className="hidden md:flex">
                <ViewToggle mode={mode} onChange={onModeChange} className="border-0" />
            </ToolbarSection>

            <ToolbarButton onClick={onAdd}>
                <Plus className="mr-2 h-4 w-4" /> Agregar
            </ToolbarButton>
        </DataToolbar>
    );
}
