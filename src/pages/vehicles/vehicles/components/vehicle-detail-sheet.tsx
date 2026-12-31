import { format } from "date-fns";
import { es } from "date-fns/locale";
import { MapPin, Pencil, Plus, QrCode, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { DetailField as Field } from "@/components/data-view/detail-field";
import { Can } from "@/components/can";
import { VehiclePhotos } from "@/components/photos/vehicle-photos";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { currentSpeed } from "@/lib/device-category";
import { toDeviceDto } from "@/lib/device-selection";
import { P } from "@/lib/permissions";
import { useDeviceStore } from "@/stores/device-store";
import type { CategorizedDevice } from "@/types/categorized-device";
import type { Vehicle } from "@/types/vehicles";
import { ColorCell, GpsStatus, OwnerCell, vehicleTitle } from "./vehicle-cells";
import { VehicleHistory } from "./vehicle-history";
import type { VehicleActions } from "./vehicle-actions";
import { wasSeen } from '@/lib/format-ago'
import { lastSeenDate } from '@/lib/last-seen'

interface VehicleDetailSheetProps extends Omit<VehicleActions, "onView"> {
    open: boolean;
    vehicle?: Vehicle;
    isLoading: boolean;
    live?: CategorizedDevice;
    hexByName: Map<string, string | undefined>;
    onClose: () => void;
}

const dateTime = (value: string) => format(new Date(value), "dd MMM yyyy, HH:mm", { locale: es });

export function VehicleDetailSheet({ open, vehicle, isLoading, live, hexByName, onClose, onEdit, onQr, onDelete }: VehicleDetailSheetProps) {
    const navigate = useNavigate();
    const setSelectedDevice = useDeviceStore((state) => state.setSelectedDevice);

    const showOnMap = () => {
        if (!live) return;
        setSelectedDevice(toDeviceDto(live));
        navigate("/maps");
    };

    return (
        <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
            <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
                {isLoading || !vehicle ? (
                    <div className="space-y-4 pt-8">
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-4 w-56" />
                        <Skeleton className="h-48 w-full" />
                    </div>
                ) : (
                    <>
                        <SheetHeader className="text-left">
                            <SheetTitle className="text-2xl tracking-wide">{vehicle.placa || "Sin placa"}</SheetTitle>
                            <SheetDescription>
                                {vehicleTitle(vehicle)}
                                {vehicle.year ? ` · ${vehicle.year}` : ""}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="mt-4 flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => onEdit(vehicle)}>
                                <Pencil className="mr-2 h-4 w-4" /> Editar
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => onQr(vehicle)}>
                                <QrCode className="mr-2 h-4 w-4" /> QR
                            </Button>
                            <Button size="sm" variant="outline" className="text-destructive" onClick={() => onDelete(vehicle)}>
                                <Trash2 className="mr-2 h-4 w-4" /> Dar de baja
                            </Button>
                        </div>

                        <Tabs defaultValue="summary" className="mt-6">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="summary">Resumen</TabsTrigger>
                                <TabsTrigger value="device">Dispositivo</TabsTrigger>
                                <TabsTrigger value="history">Historial</TabsTrigger>
                            </TabsList>

                            <TabsContent value="summary" className="space-y-6 pt-4">
                                <VehiclePhotos vehicleId={vehicle.id} readOnly />
                                <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                                    <Field label="Marca">{vehicle.model?.make?.name ?? "—"}</Field>
                                    <Field label="Modelo">{vehicle.model?.name ?? "—"}</Field>
                                    {vehicle.model?.vehicle_type && <Field label="Tipo">{vehicle.model.vehicle_type.name}</Field>}
                                    {vehicle.model?.subtype && <Field label="Subtipo">{vehicle.model.subtype.name}</Field>}
                                    {vehicle.model?.engine_cc && <Field label="Cilindrada">{vehicle.model.engine_cc} cc</Field>}
                                    <Field label="Año">{vehicle.year ?? "—"}</Field>
                                    <Field label="Color"><ColorCell color={vehicle.color} hexByName={hexByName} /></Field>
                                    <Field label="Chasis">{vehicle.chasis || "—"}</Field>
                                    <div className="col-span-2">
                                        <Field label="Dueño"><OwnerCell vehicle={vehicle} /></Field>
                                    </div>
                                    {vehicle.description && (
                                        <div className="col-span-2">
                                            <Field label="Descripción">{vehicle.description}</Field>
                                        </div>
                                    )}
                                    <Field label="Registrado">{dateTime(vehicle.created_at)}</Field>
                                    <Field label="Actualizado">{dateTime(vehicle.updated_at)}</Field>
                                </dl>
                            </TabsContent>

                            <TabsContent value="device" className="space-y-4 pt-4">
                                {vehicle.active_installation ? (
                                    <>
                                        <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                                            <Field label="IMEI">
                                                <span className="font-mono">{vehicle.active_installation.device_imei}</span>
                                            </Field>
                                            <Field label="Instalado">{dateTime(vehicle.active_installation.installed_at)}</Field>
                                            <Field label="Estado"><GpsStatus vehicle={vehicle} live={live} /></Field>
                                            {live && (
                                                <>
                                                    <Field label="Velocidad">{currentSpeed(live)} km/h</Field>
                                                    {live.battery !== undefined && <Field label="Batería">{live.battery}%</Field>}
                                                    <Field label="Última señal">
                                                        {wasSeen(lastSeenDate(live)) ? dateTime(lastSeenDate(live).toISOString()) : 'sin datos'}
                                                    </Field>
                                                </>
                                            )}
                                        </dl>
                                        <Button size="sm" variant="outline" disabled={!live} onClick={showOnMap}>
                                            <MapPin className="mr-2 h-4 w-4" /> Ver en el mapa
                                        </Button>
                                    </>
                                ) : (
                                    <div className="space-y-3 rounded-md border border-dashed p-4">
                                        <p className="text-sm text-muted-foreground">Este vehículo no tiene un dispositivo instalado.</p>
                                        <Can permission={P.installations.create}>
                                            <Button size="sm" onClick={() => navigate(`/device-installations?instalar=${vehicle.id}`)}>
                                                <Plus className="mr-2 h-4 w-4" /> Instalar dispositivo
                                            </Button>
                                        </Can>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="history" className="pt-4">
                                <VehicleHistory vehicleId={vehicle.id} />
                            </TabsContent>
                        </Tabs>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
