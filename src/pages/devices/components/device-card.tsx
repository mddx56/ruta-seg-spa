import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Device } from "@/types/schemas";
import { DeviceRowMenu, type DeviceActions } from "./device-actions";
import { ABSENT, DeviceStatusBadge, ImeiCell, SimCodeCell } from "./device-cells";

export function DeviceCard({ device, actions }: { device: Device; actions: DeviceActions }) {
    return (
        <Card className="cursor-pointer space-y-3 p-3 transition-shadow hover:shadow-md" onClick={() => actions.onView(device)}>
            <div className="flex items-start justify-between gap-2">
                <ImeiCell device={device} />
                <DeviceRowMenu device={device} actions={actions} compact />
            </div>
            <SimCodeCell device={device} />
            <div className="flex items-center justify-between gap-2 text-sm">
                <span>{device.sim_provider || ABSENT}</span>
                <DeviceStatusBadge device={device} />
            </div>
        </Card>
    );
}

export function DeviceCardSkeleton() {
    return (
        <Card className="space-y-3 p-3">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-20" />
        </Card>
    );
}
