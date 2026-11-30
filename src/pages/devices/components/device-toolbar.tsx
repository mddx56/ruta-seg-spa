import { Download, Loader2, Plus, Upload } from "lucide-react";

import { DataToolbar, ToolbarButton, ToolbarSection } from "@/components/data-view/data-toolbar";
import { SearchInput } from "@/components/data-view/search-input";
import { SegmentedFilter } from "@/components/data-view/segmented-filter";
import type { ViewMode } from "@/components/data-view/use-view-mode";
import { ViewToggle } from "@/components/data-view/view-toggle";
import { DEVICE_STATES, type DeviceFilters, type DeviceState } from "../lib/use-device-filters";

const STATE_OPTIONS: ReadonlyArray<{ value: DeviceState; label: string }> = DEVICE_STATES.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
}));

interface DeviceToolbarProps {
    filters: DeviceFilters;
    onChange: (changes: Partial<Record<keyof DeviceFilters, unknown>>) => void;
    total?: number;
    mode: ViewMode;
    onModeChange: (mode: ViewMode) => void;
    onAdd: () => void;
    onExport: () => void;
    exporting: boolean;
    onRefresh: () => void;
    isRefreshing: boolean;
}

export function DeviceToolbar({ filters, onChange, total, mode, onModeChange, onAdd, onExport, exporting, onRefresh, isRefreshing }: DeviceToolbarProps) {
    return (
        <DataToolbar onRefresh={onRefresh} isRefreshing={isRefreshing}>
            <ToolbarSection grow>
                <SearchInput
                    bare
                    value={filters.q}
                    onSearch={(value) => onChange({ q: value || null, page: 1 })}
                    placeholder="Buscar por IMEI o SIM"
                    label="Buscar dispositivos"
                />
            </ToolbarSection>

            <ToolbarSection>
                <SegmentedFilter
                    label="Filtrar por estado"
                    options={STATE_OPTIONS}
                    value={filters.estado}
                    onChange={(value) => onChange({ estado: value, page: 1 })}
                />
            </ToolbarSection>

            {total !== undefined && (
                <ToolbarSection className="hidden px-4 text-sm text-muted-foreground lg:flex">
                    {total} {total === 1 ? "dispositivo" : "dispositivos"}
                </ToolbarSection>
            )}

            <ToolbarSection className="hidden md:flex">
                <ViewToggle mode={mode} onChange={onModeChange} className="border-0" />
            </ToolbarSection>

            <ToolbarButton onClick={onExport} disabled={exporting}>
                {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                Exportar
            </ToolbarButton>
            <ToolbarButton disabled title="Próximamente">
                <Upload className="mr-2 h-4 w-4" /> Importar
            </ToolbarButton>
            <ToolbarButton onClick={onAdd}>
                <Plus className="mr-2 h-4 w-4" /> Agregar
            </ToolbarButton>
        </DataToolbar>
    );
}
