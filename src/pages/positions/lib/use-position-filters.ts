import { format, parse } from "date-fns";
import { parseAsString, useQueryStates } from "nuqs";

import { usePreferences } from "@/stores/preferences-store";

const DATE_FORMAT = "yyyy-MM-dd";

export const toDateParam = (date: Date) => format(date, DATE_FORMAT);
export const fromDateParam = (value: string) => parse(value, DATE_FORMAT, new Date());

/** Dispositivo y fecha viven en la URL; si la dirección no trae dispositivo, se usa el último que consultó la persona. */
export function usePositionFilters() {
    const [filters, setFilters] = useQueryStates(
        { imei: parseAsString, fecha: parseAsString.withDefault(toDateParam(new Date())) },
        { clearOnDefault: true },
    );
    const lastImei = usePreferences((state) => state.lastPositionsImei);
    const rememberImei = usePreferences((state) => state.setLastPositionsImei);

    return {
        imei: filters.imei ?? lastImei,
        date: fromDateParam(filters.fecha),
        setImei: (imei: string | null) => {
            rememberImei(imei);
            setFilters({ imei });
        },
        setDate: (date?: Date) => date && setFilters({ fecha: toDateParam(date) }),
    };
}
