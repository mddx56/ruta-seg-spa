import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SatelliteDish, Clock, Navigation, Gauge, Battery, Zap, ZapOff, WifiOff, Radio, Power } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import type { CategorizedDevice } from '@/types/categorized-device';
import { resolveCategory } from '@/lib/device-status';
import { useNow } from '@/hooks/use-now';

interface DeviceLiveStatusCardProps {
    device: CategorizedDevice;
}

const STATUS_CONFIG: Record<
    CategorizedDevice['category'],
    { color: string; bgColor: string; label: string; icon: typeof Gauge }
> = {
    live: { color: 'text-green-500', bgColor: 'bg-green-500', label: 'En Vivo', icon: Gauge },
    idling: { color: 'text-blue-500', bgColor: 'bg-blue-500', label: 'Detenido', icon: Radio },
    parked: { color: 'text-red-500', bgColor: 'bg-red-500', label: 'Apagado', icon: Power },
    offline: { color: 'text-gray-400', bgColor: 'bg-gray-400', label: 'Offline', icon: WifiOff },
};

export function DeviceLiveStatusCard({ device }: DeviceLiveStatusCardProps) {
    // Se reevalúa periódicamente: si el dispositivo dejó de transmitir no llega ningún
    // mensaje nuevo por WebSocket que lo marque como offline, así que sin este tick la
    // tarjeta se quedaría mostrando el último estado (p. ej. "En Vivo") indefinidamente.
    const now = useNow();
    const category = resolveCategory(device, now);
    const statusConfig = STATUS_CONFIG[category];
    const titleText = device.model || 'Dispositivo';
    const lastUpdate = new Date(device.device_time);

    return (
        <Card className="absolute z-[1000] shadow-xl border-muted/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60
            md:top-4 md:right-16 md:w-72 md:left-auto md:bottom-auto
            bottom-20 left-4 right-4 w-auto rounded-xl">
            <CardHeader className="p-3 pb-2">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <SatelliteDish className="h-4 w-4 text-primary" />
                    <span className="truncate">{titleText}</span>
                    {/* Indicador de estado dinámico */}
                    <span className={`ml-auto flex h-2.5 w-2.5 rounded-full ${statusConfig.bgColor} shadow-sm`} />
                </CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
                <div className="flex flex-col gap-2.5 text-xs mt-2">

                    {/* 1. Estado Actual (Velocidad / Status) */}
                    <div className="flex items-center justify-between pb-2.5 border-b">
                        <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${statusConfig.bgColor}/15`}>
                                <statusConfig.icon className={`h-3.5 w-3.5 ${statusConfig.color}`} />
                            </div>
                            <div>
                                <p className="text-muted-foreground text-[10px] leading-none mb-0.5">Estado</p>
                                <p className={`font-bold text-sm leading-none ${statusConfig.color}`}>
                                    {statusConfig.label}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-muted-foreground text-[10px] leading-none mb-0.5">Velocidad</p>
                            <p className="font-mono font-semibold text-sm leading-none">
                                {device.speed.toFixed(1)} <span className="text-[10px] text-muted-foreground font-normal">km/h</span>
                            </p>
                        </div>
                    </div>

                    {/* 2. Fila: Batería / Rumbo / Ignición */}
                    <div className="grid grid-cols-3 gap-2">
                        {/* Batería */}
                        <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted/40">
                            <Battery className={`h-4 w-4 ${device.ignition
                                ? 'text-green-500'
                                : 'text-muted-foreground'
                                }`} />
                            <p className="font-semibold text-xs leading-none">{device.battery}%</p>
                            <p className="text-muted-foreground text-[9px] leading-none">Batería</p>
                            <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all ${device.ignition
                                        ? 'bg-green-500'
                                        : 'bg-muted-foreground/40'
                                        }`}
                                    style={{ width: `${device.battery}%` }}
                                />
                            </div>
                        </div>

                        {/* Rumbo */}
                        <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted/40">
                            <Navigation
                                className="h-4 w-4 text-blue-500 transition-transform"
                                style={{ transform: `rotate(${device.course}deg)` }}
                            />
                            <p className="font-semibold text-xs leading-none">{device.course}°</p>
                            <p className="text-muted-foreground text-[9px] leading-none">Rumbo</p>
                        </div>

                        {/* Ignición */}
                        <div className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${device.ignition
                            ? 'bg-amber-500/10 border border-amber-500/30'
                            : 'bg-muted/40'
                            }`}>
                            {device.ignition
                                ? <Zap className="h-4 w-4 text-amber-500" />
                                : <ZapOff className="h-4 w-4 text-muted-foreground" />
                            }
                            <p className={`font-semibold text-xs leading-none ${device.ignition ? 'text-amber-500' : 'text-muted-foreground'
                                }`}>
                                {device.ignition ? 'ON' : 'OFF'}
                            </p>
                            <p className="text-muted-foreground text-[9px] leading-none">Encendido</p>
                        </div>
                    </div>

                    {/* 3. Fecha */}
                    <div className="flex items-center gap-2 pt-2 border-t">
                        <Clock className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                        <div>
                            <p className="text-muted-foreground text-[9px] leading-none mb-0.5">Última actualización</p>
                            <p className="font-mono text-[10px] font-medium leading-none">
                                {lastUpdate.toLocaleString()}
                                <span className="ml-1.5 font-sans text-muted-foreground">
                                    ({formatDistanceToNow(lastUpdate, { addSuffix: true, locale: es })})
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
