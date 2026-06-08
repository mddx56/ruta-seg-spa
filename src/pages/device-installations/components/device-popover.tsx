import React from "react";
import { useQuery } from "@tanstack/react-query";
import { deviceService } from "@/services/device-service";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Cpu, Phone, CheckCircle2, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface DevicePopoverProps {
    imei: string;
}

export const DevicePopover: React.FC<DevicePopoverProps> = ({ imei }) => {
    const { data: response, isLoading, error } = useQuery({
        queryKey: ["device-full", imei],
        queryFn: () => deviceService.getDeviceFull(imei),
        enabled: !!imei,
    });

    const deviceData = response?.data;
    const device = deviceData?.device;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <span className="cursor-pointer font-medium hover:underline text-foreground decoration-muted-foreground underline-offset-4">
                    {imei}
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
                            <Cpu className="h-5 w-5 text-muted-foreground shadow-sm" />
                        </div>
                        
                        <div className="flex flex-col space-y-3 flex-1 overflow-hidden">
                            <div>
                                <h4 className="text-sm font-medium leading-none text-foreground truncate">
                                    Dispositivo
                                </h4>
                                <p className="text-xs font-mono text-muted-foreground mt-1.5 truncate">IMEI: {imei}</p>
                            </div>
                            
                            <div className="pt-2 border-t border-border/40 text-xs text-muted-foreground">
                                <div className="flex items-start gap-2">
                                    <Phone className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                    <div className="flex flex-col overflow-hidden">
                                        <span>Número SIM</span>
                                        <span className="font-medium text-foreground truncate mt-0.5">{device?.sim_phone_number || "Sin número"}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-1 flex items-center text-xs gap-1.5">
                                {deviceData?.available_for_installation ? (
                                    <>
                                        <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                                        <span className="font-medium text-foreground">Disponible</span>
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="h-3.5 w-3.5 text-destructive" />
                                        <span className="font-medium text-foreground">En uso</span>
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
