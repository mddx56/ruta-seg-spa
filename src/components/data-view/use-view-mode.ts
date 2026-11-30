import { parseAsStringLiteral, useQueryState } from "nuqs";

import { usePreferences, type ViewModePreference } from "@/stores/preferences-store";

export const VIEW_MODES = ["lista", "tarjetas"] as const;
export type ViewMode = ViewModePreference;

/**
 * Lista o tarjetas. Manda la dirección si trae `?vista=`; si no, lo último que eligió la persona
 * en esta página; y si nunca eligió, el valor por defecto de la página.
 */
export function useViewMode(page: string, defaultMode: ViewMode) {
    const [fromUrl, setFromUrl] = useQueryState("vista", parseAsStringLiteral(VIEW_MODES));
    const remembered = usePreferences((state) => state.viewModes[page]);
    const remember = usePreferences((state) => state.setViewMode);

    const setMode = (mode: ViewMode) => {
        remember(page, mode);
        setFromUrl(null);
    };

    return [fromUrl ?? remembered ?? defaultMode, setMode] as const;
}
