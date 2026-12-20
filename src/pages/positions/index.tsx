import { useQuery } from "@tanstack/react-query";
import { Download, MapPinOff, RefreshCw, Satellite } from "lucide-react";
import { useMemo, useState } from "react";

import { DataPage } from "@/components/data-view/data-page";
import { SegmentedFilter } from "@/components/data-view/segmented-filter";
import { EmptyState } from "@/components/data-view/empty-state";
import { Button } from "@/components/ui/button";
import { usePositionCoordinates } from "@/hooks/use-position-coordinates";
import { getErrorMessage } from "@/lib/api-error";
import { downloadCsv } from "@/lib/csv";
import { useEndUserView } from "@/pages/maps/lib/use-end-user-view";
import { getPositionDevices } from "@/services/position-service";
import type { NumberedPosition } from "@/types/positions";
import { PositionsFilters } from "./components/positions-filters";
import { PositionsMapDialog } from "./components/positions-map-dialog";
import { PositionsStats } from "./components/positions-stats";
import { PositionsTable } from "./components/positions-table";
import { MOTION_OPTIONS, filterByMotion, type MotionFilter } from "./lib/motion-filter";
import { positionsToCsv } from "./lib/positions-csv";
import { toDateParam, usePositionFilters } from "./lib/use-position-filters";

export default function PositionsPage() {
    const { imei: requestedImei, date, setImei, setDate } = usePositionFilters();
    const endUser = useEndUserView();
    const [motion, setMotion] = useState<MotionFilter>("all");
    const [mapOpen, setMapOpen] = useState(false);
    const [focus, setFocus] = useState<NumberedPosition | undefined>();

    const { data: devices = [], isLoading: loadingDevices } = useQuery({
        queryKey: ["devices", "with-vehicle"],
        queryFn: getPositionDevices,
    });

    const imei = loadingDevices || devices.some((candidate) => candidate.imei === requestedImei) ? requestedImei : null;

    const dateParam = toDateParam(date);
    const { data: positions, isLoading, isFetching, isError, error, refetch } = usePositionCoordinates(imei, dateParam);

    const listed = useMemo(() => filterByMotion(positions ?? [], motion), [positions, motion]);

    const openMap = (position?: NumberedPosition) => {
        setFocus(position);
        setMapOpen(true);
    };

    const device = devices.find((candidate) => candidate.imei === imei);
    const subtitle = `${device?.plate || imei || ""} · ${dateParam} · ${positions?.length ?? 0} puntos`;

    const empty = !imei ? (
        <EmptyState icon={Satellite} title="Elige un dispositivo" description="Selecciona un dispositivo y una fecha para ver sus posiciones." />
    ) : isError ? (
        <EmptyState
            icon={MapPinOff}
            title="No pudimos cargar las posiciones"
            description={getErrorMessage(error)}
            action={
                <Button variant="outline" onClick={() => refetch()}>
                    <RefreshCw className="mr-2 h-4 w-4" /> Reintentar
                </Button>
            }
        />
    ) : (
        <EmptyState icon={MapPinOff} title="Sin posiciones para esta fecha" description="Prueba con otro día u otro dispositivo." />
    );

    return (
        <DataPage title="Posiciones" description="Historial de coordenadas de un dispositivo por día.">
            <PositionsFilters
                devices={devices}
                loadingDevices={loadingDevices}
                imei={imei}
                date={date}
                onImeiChange={setImei}
                onDateChange={setDate}
                canShowMap={!!positions?.length}
                onShowMap={() => openMap()}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
            />

            {imei && <PositionsStats positions={positions} isLoading={isLoading} />}

            {endUser && !!positions?.length && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <SegmentedFilter label="Estado" options={MOTION_OPTIONS} value={motion} onChange={setMotion} />
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadCsv(`posiciones_${device?.plate || imei}_${dateParam}.csv`, positionsToCsv(listed))}
                    >
                        <Download className="mr-2 h-4 w-4" /> Exportar CSV
                    </Button>
                </div>
            )}

            <PositionsTable positions={endUser ? listed : positions} isLoading={!!imei && isLoading} empty={empty} onOpen={openMap} />

            <PositionsMapDialog
                isOpen={mapOpen}
                onClose={() => setMapOpen(false)}
                positions={positions ?? []}
                focus={focus}
                subtitle={subtitle}
            />
        </DataPage>
    );
}
