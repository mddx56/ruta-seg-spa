import type { VisibilityState } from "@tanstack/react-table";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ThemePreference = "dark" | "light" | "system";
export type ViewModePreference = "lista" | "tarjetas";

const LEGACY_THEME_KEY = "vite-ui-theme";
const LEGACY_SIDEBAR_KEY = "collapsed-sidebar";

/** Lo que la persona ya había elegido antes de existir este almacén no se pierde. */
function legacyTheme(): ThemePreference {
    const stored = localStorage.getItem(LEGACY_THEME_KEY);
    return stored === "dark" || stored === "light" || stored === "system" ? stored : "light";
}

function legacySidebarCollapsed(): boolean {
    return localStorage.getItem(LEGACY_SIDEBAR_KEY) === "true";
}

interface PreferencesState {
    theme: ThemePreference;
    sidebarCollapsed: boolean;
    /** Grupo del menú que está desplegado (solo uno a la vez). */
    sidebarOpenGroup: string | null;
    /** Vista de lista o tarjetas, por página. */
    viewModes: Record<string, ViewModePreference>;
    /** Filas por página, por tabla. */
    pageSizes: Record<string, number>;
    /** Columnas visibles, por tabla. */
    columnVisibility: Record<string, VisibilityState>;
    /** Último dispositivo consultado en Posiciones. */
    lastPositionsImei: string | null;
    /** Franja de alertas del monitoreo oculta por el usuario. */
    alertStripHidden: boolean;
    /** Tipo de vehículo que filtra el monitoreo del cliente final; null muestra todos. */
    vehicleTypeFilter: string | null;
    /** Marca como "Nueva" las alertas que llegan con el monitoreo abierto. */
    highlightNewAlerts: boolean;
    /** Códigos de tipos de alarma que el cliente final oculta del monitoreo (mapa y franja de alertas). */
    hiddenAlarmTypes: string[];
    /** Barra del vehículo del monitoreo: extendida (ancha y fija, la de la plantilla; por defecto) o comprimida (tarjeta movible). */
    vehicleBarExpanded: boolean;
    /** Posición de la tarjeta comprimida dentro del mapa; null la deja centrada arriba. */
    vehicleBarPosition: { x: number; y: number } | null;

    setTheme: (theme: ThemePreference) => void;
    setSidebarCollapsed: (collapsed: boolean) => void;
    setSidebarOpenGroup: (group: string | null) => void;
    setViewMode: (page: string, mode: ViewModePreference) => void;
    setPageSize: (table: string, size: number) => void;
    setColumnVisibility: (table: string, visibility: VisibilityState) => void;
    setLastPositionsImei: (imei: string | null) => void;
    setAlertStripHidden: (hidden: boolean) => void;
    setVehicleTypeFilter: (typeId: string | null) => void;
    setHighlightNewAlerts: (highlight: boolean) => void;
    toggleAlarmType: (typeCode: string) => void;
    setVehicleBarExpanded: (expanded: boolean) => void;
    setVehicleBarPosition: (position: { x: number; y: number } | null) => void;
}

export const usePreferences = create<PreferencesState>()(
    persist(
        (set) => ({
            theme: legacyTheme(),
            sidebarCollapsed: legacySidebarCollapsed(),
            sidebarOpenGroup: null,
            viewModes: {},
            pageSizes: {},
            columnVisibility: {},
            lastPositionsImei: null,
            alertStripHidden: false,
            vehicleTypeFilter: null,
            highlightNewAlerts: true,
            hiddenAlarmTypes: [],
            vehicleBarExpanded: true,
            vehicleBarPosition: null,

            setTheme: (theme) => set({ theme }),
            setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
            setSidebarOpenGroup: (sidebarOpenGroup) => set({ sidebarOpenGroup }),
            setViewMode: (page, mode) => set((state) => ({ viewModes: { ...state.viewModes, [page]: mode } })),
            setPageSize: (table, size) => set((state) => ({ pageSizes: { ...state.pageSizes, [table]: size } })),
            setColumnVisibility: (table, visibility) =>
                set((state) => ({ columnVisibility: { ...state.columnVisibility, [table]: visibility } })),
            setLastPositionsImei: (lastPositionsImei) => set({ lastPositionsImei }),
            setAlertStripHidden: (alertStripHidden) => set({ alertStripHidden }),
            setVehicleTypeFilter: (vehicleTypeFilter) => set({ vehicleTypeFilter }),
            setHighlightNewAlerts: (highlightNewAlerts) => set({ highlightNewAlerts }),
            toggleAlarmType: (typeCode) =>
                set((state) => ({
                    hiddenAlarmTypes: state.hiddenAlarmTypes.includes(typeCode)
                        ? state.hiddenAlarmTypes.filter((code) => code !== typeCode)
                        : [...state.hiddenAlarmTypes, typeCode],
                })),
            setVehicleBarExpanded: (vehicleBarExpanded) => set({ vehicleBarExpanded }),
            setVehicleBarPosition: (vehicleBarPosition) => set({ vehicleBarPosition }),
        }),
        {
            name: "user-preferences",
            version: 1,
            storage: createJSONStorage(() => localStorage),
            partialize: ({ theme, sidebarCollapsed, sidebarOpenGroup, viewModes, pageSizes, columnVisibility, lastPositionsImei, alertStripHidden, vehicleTypeFilter, highlightNewAlerts, hiddenAlarmTypes, vehicleBarExpanded, vehicleBarPosition }) => ({
                theme,
                sidebarCollapsed,
                sidebarOpenGroup,
                viewModes,
                pageSizes,
                columnVisibility,
                lastPositionsImei,
                alertStripHidden,
                vehicleTypeFilter,
                highlightNewAlerts,
                hiddenAlarmTypes,
                vehicleBarExpanded,
                vehicleBarPosition,
            }),
        },
    ),
);
