import { subDays } from "date-fns";
import { Map as MapIcon } from "lucide-react";
import { useMemo } from "react";

import { SearchableSelect } from "@/components/common/searchable-select";
import { DatePicker } from "@/components/custom/date-picker";
import { DataToolbar, ToolbarButton, ToolbarSection } from "@/components/data-view/data-toolbar";
import type { PositionDevice } from "@/services/position-service";

interface PositionsFiltersProps {
    devices: PositionDevice[];
    loadingDevices: boolean;
    imei: string | null;
    date: Date;
    onImeiChange: (imei: string) => void;
    onDateChange: (date?: Date) => void;
    canShowMap: boolean;
    onShowMap: () => void;
    onRefresh: () => void;
    isRefreshing: boolean;
}

const deviceLabel = (device: PositionDevice) => device.plate || "Sin vehículo";

export function PositionsFilters({
    devices,
    loadingDevices,
    imei,
    date,
    onImeiChange,
    onDateChange,
    canShowMap,
    onShowMap,
    onRefresh,
    isRefreshing,
}: PositionsFiltersProps) {
    const options = useMemo(
        () =>
            devices.map((device) => ({
                value: device.imei,
                label: deviceLabel(device),
                description: [device.make, device.model, device.imei].filter(Boolean).join(" · "),
            })),
        [devices],
    );

    return (
        <DataToolbar onRefresh={imei ? onRefresh : undefined} isRefreshing={isRefreshing}>
            <ToolbarSection grow>
                <SearchableSelect
                    options={options}
                    value={imei ?? ""}
                    onChange={onImeiChange}
                    placeholder={loadingDevices ? "Cargando dispositivos…" : "Elegir dispositivo"}
                    searchPlaceholder="Buscar por placa, marca o IMEI…"
                    disabled={loadingDevices}
                    className="h-10 border-0 shadow-none"
                />
            </ToolbarSection>

            <ToolbarSection>
                <div className="w-[210px]">
                    <DatePicker date={date} setDate={onDateChange} className="h-10 border-0 shadow-none" />
                </div>
            </ToolbarSection>

            <ToolbarButton onClick={() => onDateChange(new Date())}>Hoy</ToolbarButton>
            <ToolbarButton onClick={() => onDateChange(subDays(new Date(), 1))}>Ayer</ToolbarButton>
            <ToolbarButton disabled={!canShowMap} onClick={onShowMap}>
                <MapIcon className="mr-2 h-4 w-4" /> Ver recorrido
            </ToolbarButton>
        </DataToolbar>
    );
}
