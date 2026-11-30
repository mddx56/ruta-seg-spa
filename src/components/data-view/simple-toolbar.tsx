import { Plus } from "lucide-react";
import type { ReactNode } from "react";

import { DataToolbar, ToolbarButton, ToolbarSection } from "./data-toolbar";
import { SearchInput } from "./search-input";
import type { ViewMode } from "./use-view-mode";
import { ViewToggle } from "./view-toggle";

interface SimpleToolbarProps {
    search: string;
    onSearch: (value: string) => void;
    searchPlaceholder: string;
    searchLabel: string;
    /** Total de elementos y cómo se llaman: "3 marcas". */
    total?: number;
    singular?: string;
    plural?: string;
    mode: ViewMode;
    onModeChange: (mode: ViewMode) => void;
    addLabel: string;
    onAdd: () => void;
    onRefresh?: () => void;
    isRefreshing?: boolean;
    /** Filtros propios de la página, en su propia sección de la barra. */
    filters?: ReactNode;
}

/** Barra estándar de las pantallas de catálogo: búsqueda, filtros propios, vista, agregar y actualizar. */
export function SimpleToolbar({
    search,
    onSearch,
    searchPlaceholder,
    searchLabel,
    total,
    singular = "elemento",
    plural = "elementos",
    mode,
    onModeChange,
    addLabel,
    onAdd,
    onRefresh,
    isRefreshing,
    filters,
}: SimpleToolbarProps) {
    return (
        <DataToolbar onRefresh={onRefresh} isRefreshing={isRefreshing}>
            <ToolbarSection grow>
                <SearchInput bare value={search} onSearch={onSearch} placeholder={searchPlaceholder} label={searchLabel} />
            </ToolbarSection>

            {filters && <ToolbarSection>{filters}</ToolbarSection>}

            {total !== undefined && (
                <ToolbarSection className="hidden px-4 text-sm text-muted-foreground lg:flex">
                    {total} {total === 1 ? singular : plural}
                </ToolbarSection>
            )}

            <ToolbarSection className="hidden md:flex">
                <ViewToggle mode={mode} onChange={onModeChange} className="border-0" />
            </ToolbarSection>

            <ToolbarButton onClick={onAdd}>
                <Plus className="mr-2 h-4 w-4" /> {addLabel}
            </ToolbarButton>
        </DataToolbar>
    );
}
