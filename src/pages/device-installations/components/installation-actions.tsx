import { History, PackageX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePermission } from "@/hooks/use-access";
import { P } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { DeviceInstallation } from "@/types/installations";
import { isActive } from "./installation-cells";

export interface InstallationActions {
    onHistory: (installation: DeviceInstallation) => void;
    onUninstall: (installation: DeviceInstallation) => void;
}

interface RowActionsProps {
    installation: DeviceInstallation;
    actions: InstallationActions;
    compact?: boolean;
}

export function RowActions({ installation, actions, compact }: RowActionsProps) {
    const canUninstall = usePermission(P.installations.uninstall);

    return (
        <div className="flex items-center justify-end gap-0.5" onClick={(event) => event.stopPropagation()}>
            {!compact && (
                <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => actions.onHistory(installation)}>
                    <History className="mr-1.5 h-4 w-4" /> Historial
                </Button>
            )}
            {canUninstall && isActive(installation) && (
                <Button
                    variant="ghost"
                    size="sm"
                    className={cn("h-8 px-2 text-destructive hover:text-destructive", compact && "h-7")}
                    onClick={() => actions.onUninstall(installation)}
                >
                    <PackageX className="mr-1.5 h-4 w-4" /> Desinstalar
                </Button>
            )}
        </div>
    );
}
