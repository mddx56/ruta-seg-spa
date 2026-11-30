import { Plus } from "lucide-react";

import { DataToolbar, ToolbarButton, ToolbarSection } from "@/components/data-view/data-toolbar";
import { SearchInput } from "@/components/data-view/search-input";
import { SegmentedFilter } from "@/components/data-view/segmented-filter";
import type { ViewMode } from "@/components/data-view/use-view-mode";
import { ViewToggle } from "@/components/data-view/view-toggle";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { USER_ROLES } from "@/services/user-service";
import type { UserFilters } from "../lib/use-user-filters";
import { ROLE_LABELS, STATE_LABELS } from "../lib/user-state";

const ALL = "all";

const STATE_OPTIONS = [
    { value: ALL, label: "Todos" },
    { value: "activo", label: `${STATE_LABELS.activo}s` },
    { value: "bloqueado", label: `${STATE_LABELS.bloqueado}s` },
    { value: "deshabilitado", label: `${STATE_LABELS.deshabilitado}s` },
] as const;

interface UserToolbarProps {
    filters: UserFilters;
    onChange: (changes: Partial<Record<keyof UserFilters, unknown>>) => void;
    total?: number;
    mode: ViewMode;
    onModeChange: (mode: ViewMode) => void;
    onAdd: () => void;
    onRefresh: () => void;
    isRefreshing: boolean;
}

export function UserToolbar({ filters, onChange, total, mode, onModeChange, onAdd, onRefresh, isRefreshing }: UserToolbarProps) {
    return (
        <DataToolbar onRefresh={onRefresh} isRefreshing={isRefreshing}>
            <ToolbarSection grow>
                <SearchInput
                    bare
                    value={filters.q}
                    onSearch={(value) => onChange({ q: value || null, page: 1 })}
                    placeholder="Buscar por nombre, correo, usuario o teléfono"
                    label="Buscar usuarios"
                />
            </ToolbarSection>

            <ToolbarSection>
                <SegmentedFilter
                    label="Filtrar por estado"
                    options={STATE_OPTIONS}
                    value={filters.estado ?? ALL}
                    onChange={(value) => onChange({ estado: value === ALL ? null : value, page: 1 })}
                />
            </ToolbarSection>

            <ToolbarSection>
                <Select value={filters.rol ?? ALL} onValueChange={(value) => onChange({ rol: value === ALL ? null : value, page: 1 })}>
                    <SelectTrigger className="h-9 w-[150px] border-0 shadow-none focus:ring-0">
                        <SelectValue placeholder="Rol" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>Todos los roles</SelectItem>
                        {USER_ROLES.map((role) => (
                            <SelectItem key={role} value={role}>
                                {ROLE_LABELS[role]}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </ToolbarSection>

            {total !== undefined && (
                <ToolbarSection className="hidden px-4 text-sm text-muted-foreground lg:flex">
                    {total} {total === 1 ? "usuario" : "usuarios"}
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
