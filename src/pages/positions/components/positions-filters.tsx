import { subDays } from "date-fns";
import { Map as MapIcon } from "lucide-react";
import { useMemo } from "react";

import { VehicleTypeBadge } from "@/components/common/vehicle-type-icon";
import { SearchableSelect } from "@/components/common/searchable-select";
import { DatePicker } from "@/components/custom/date-picker";
import { DataToolbar, ToolbarButton, ToolbarSection } from "@/components/data-view/data-toolbar";
import { useEndUserView } from "@/pages/maps/lib/use-end-user-view";
import { useFleetVehicleTypes } from "@/pages/maps/lib/use-fleet-vehicle-types";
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
    const endUser = useEndUserView();
    const { typeOf } = useFleetVehicleTypes(endUser);

    const options = useMemo(
        () =>
            devices.map((device) => {
                const type = endUser ? typeOf({ placa: device.plate }) : undefined;
                return {
                    value: device.imei,
                    label: deviceLabel(device),
                    description: [device.make, device.model, device.imei].filter(Boolean).join(" · "),
                    icon: type && <VehicleTypeBadge type={type} className="size-6" />,
                };
            }),
        [devices, endUser, typeOf],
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
