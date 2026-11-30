import { useQuery } from "@tanstack/react-query";
import { PackageX, Smartphone } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/data-view/empty-state";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/lib/api-error";
import { deviceInstallationService } from "@/services/device-installation-service";
import type { DeviceInstallation, HistoryScope, InstallationHistoryItem } from "@/types/installations";
import { InstallationStatusBadge, PersonLine, formatDateTime } from "./installation-cells";

type Scope = "vehicle" | "device";

interface HistoryTimelineProps {
    scope: HistoryScope;
    highlightId: string;
    emptyText: string;
}

function TimelineItem({ item, highlighted }: { item: InstallationHistoryItem; highlighted: boolean }) {
    const active = !item.removed_at;
    const vehicle = [item.vehicle.make, item.vehicle.model].filter(Boolean).join(" ");

    return (
        <li className="relative pl-6">
            <span className={cn("absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 border-background ring-2", active ? "bg-green-500 ring-green-500/40" : "bg-muted-foreground ring-muted")} />
            <div className={cn("space-y-1 rounded-md border p-3", highlighted && "border-primary/50 bg-primary/5")}>
                <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">
                        {item.vehicle.placa || "Sin placa"}
                        {vehicle && <span className="ml-2 text-xs font-normal text-muted-foreground">{vehicle}</span>}
                    </p>
                    <InstallationStatusBadge installation={item} />
                </div>
                <p className="font-mono text-xs text-muted-foreground">{item.imei}</p>

                <div className="space-y-0.5 pt-1 text-sm">
                    <p>
                        <span className="text-muted-foreground">Instalada:</span> {formatDateTime(item.installed_at)}
                    </p>
                    <PersonLine label="Instaló" person={item.installed_by} />
                    {item.install_reason && <p className="text-xs text-muted-foreground">Motivo: {item.install_reason}</p>}
                </div>

                {item.removed_at && (
                    <div className="space-y-0.5 border-t pt-2 text-sm">
                        <p>
                            <span className="text-muted-foreground">Retirada:</span> {formatDateTime(item.removed_at)}
                        </p>
                        <PersonLine label="Retiró" person={item.removed_by} />
                        {item.removal_reason && <p className="text-xs text-muted-foreground">Motivo: {item.removal_reason}</p>}
                    </div>
                )}
            </div>
        </li>
    );
}

function HistoryTimeline({ scope, highlightId, emptyText }: HistoryTimelineProps) {
    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: ["device-installations", "history", scope],
        queryFn: () => deviceInstallationService.getHistory(scope),
    });

    if (isLoading) {
        return (
            <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} className="h-28 w-full" />
                ))}
            </div>
        );
    }
    if (isError) {
        return (
            <EmptyState
                icon={PackageX}
                title="No pudimos cargar el historial"
                description={getErrorMessage(error)}
                action={<Button variant="outline" onClick={() => refetch()}>Reintentar</Button>}
            />
        );
    }
    if (!data?.length) return <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">{emptyText}</p>;

    return (
        <ol className="relative space-y-3 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-border">
            {data.map((item) => (
                <TimelineItem key={item.installation_id} item={item} highlighted={item.installation_id === highlightId} />
            ))}
        </ol>
    );
}

interface InstallationHistorySheetProps {
    installation?: DeviceInstallation;
    onClose: () => void;
}

export function InstallationHistorySheet({ installation, onClose }: InstallationHistorySheetProps) {
    const [scope, setScope] = useState<Scope>("vehicle");

    return (
        <Sheet open={!!installation} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
                {installation && (
                    <>
                        <SheetHeader className="text-left">
                            <SheetTitle className="flex items-center gap-2 text-2xl tracking-wide">
                                {installation.vehicle.placa || "Sin placa"}
                            </SheetTitle>
                            <SheetDescription className="flex items-center gap-1.5 font-mono">
                                <Smartphone className="h-3.5 w-3.5" /> {installation.imei}
                            </SheetDescription>
                        </SheetHeader>

                        <Tabs value={scope} onValueChange={(value) => setScope(value as Scope)} className="mt-6">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="vehicle">Del vehículo</TabsTrigger>
                                <TabsTrigger value="device">Del dispositivo</TabsTrigger>
                            </TabsList>
                            <TabsContent value="vehicle" className="pt-4">
                                <HistoryTimeline
                                    scope={{ vehicleId: installation.vehicle.id }}
                                    highlightId={installation.installation_id}
                                    emptyText="Este vehículo no tiene instalaciones registradas."
                                />
                            </TabsContent>
                            <TabsContent value="device" className="pt-4">
                                <HistoryTimeline
                                    scope={{ imei: installation.imei }}
                                    highlightId={installation.installation_id}
                                    emptyText="Este dispositivo no tiene instalaciones registradas."
                                />
                            </TabsContent>
                        </Tabs>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
