import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getVehicleByChassis } from "@/services/vehicle-service";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Car, User, CheckCircle2, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface VehiclePopoverProps {
    chassis: string;
}

export const VehiclePopover: React.FC<VehiclePopoverProps> = ({ chassis }) => {
    const { data: response, isLoading, error } = useQuery({
        queryKey: ["vehicle-by-chassis", chassis],
        queryFn: () => getVehicleByChassis(chassis),
        enabled: !!chassis,
    });

    const vehicleData = response?.data;
    const vehicle = vehicleData?.vehicle;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <span className="cursor-pointer font-medium hover:underline text-foreground decoration-muted-foreground underline-offset-4">
                    {chassis}
                </span>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4 shadow-xl border-border/40 bg-background/95 backdrop-blur-md" align="start">
                {isLoading ? (
                    <div className="flex items-start space-x-4">
                        <Skeleton className="h-10 w-10 rounded-md" />
                        <div className="space-y-2 flex-1 pt-1">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                    </div>
                ) : error ? (
                    <div className="text-sm text-muted-foreground">No se pudo cargar la información.</div>
                ) : (
                    <div className="flex gap-4">
                        <div className="h-10 w-10 flex flex-shrink-0 items-center justify-center rounded-md border border-border/40 bg-muted/30">
                            <Car className="h-5 w-5 text-muted-foreground shadow-sm" />
                        </div>
                        
                        <div className="flex flex-col space-y-3 flex-1 overflow-hidden">
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <h4 className="text-sm font-medium leading-none text-foreground truncate">
                                        {vehicle?.model?.make?.name || "Vehículo"} {vehicle?.model?.name}
                                    </h4>
                                    <span className="text-[10px] font-medium text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded border border-border/50 whitespace-nowrap">
                                        {vehicle?.placa || "S/P"}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1.5 truncate">Chasis: {chassis}</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-y-2 pt-2 border-t border-border/40 text-xs text-muted-foreground">
                                <div>Año: <span className="text-foreground">{vehicle?.year || "-"}</span></div>
                                <div>Color: <span className="text-foreground">{vehicle?.color || "-"}</span></div>
                            </div>
                            
                            <div className="pt-2 border-t border-border/40 flex items-start gap-2 text-xs">
                                <User className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                                <div className="flex flex-col overflow-hidden">
                                    <span className="text-muted-foreground">Responsable </span>
                                    <span className="font-medium text-foreground truncate mt-0.5">{vehicle?.user?.name || "Sin asignar"}</span>
                                </div>
                            </div>

                            <div className="pt-1 flex items-center text-xs gap-1.5">
                                {vehicleData?.available_for_installation ? (
                                    <>
                                        <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                                        <span className="font-medium text-foreground">Disponible</span>
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="h-3.5 w-3.5 text-destructive" />
                                        <span className="font-medium text-foreground">Asignado</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
};
