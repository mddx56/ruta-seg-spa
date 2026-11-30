import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DeviceInstallation } from "@/types/installations";
import { RowActions, type InstallationActions } from "./installation-actions";
import { DeviceCell, InstallationStatusBadge, InstalledCell, OwnerCell, VehicleCell } from "./installation-cells";

interface InstallationCardProps {
    installation: DeviceInstallation;
    actions: InstallationActions;
}

export function InstallationCard({ installation, actions }: InstallationCardProps) {
    return (
        <Card className="cursor-pointer space-y-3 p-3 transition-shadow hover:shadow-md" onClick={() => actions.onHistory(installation)}>
            <div className="flex items-start justify-between gap-2">
                <VehicleCell installation={installation} />
                <RowActions installation={installation} actions={actions} compact />
            </div>
            <DeviceCell installation={installation} />
            <OwnerCell installation={installation} />
            <div className="flex items-end justify-between gap-2">
                <InstalledCell installation={installation} />
                <InstallationStatusBadge installation={installation} />
            </div>
        </Card>
    );
}

export function InstallationCardSkeleton() {
    return (
        <Card className="space-y-3 p-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-28" />
        </Card>
    );
}
