import { History, PackageX } from "lucide-react";

import { Button } from "@/components/ui/button";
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
    const buttonClass = cn(compact && "h-7 w-7");

    return (
        <div className="flex items-center justify-end gap-0.5" onClick={(event) => event.stopPropagation()}>
            <Button variant="ghost" size="icon" className={buttonClass} aria-label="Ver historial" title="Ver historial" onClick={() => actions.onHistory(installation)}>
                <History className="h-4 w-4" />
            </Button>
            {isActive(installation) && (
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn(buttonClass, "text-destructive hover:text-destructive")}
                    aria-label="Desinstalar"
                    title="Desinstalar"
                    onClick={() => actions.onUninstall(installation)}
                >
                    <PackageX className="h-4 w-4" />
                </Button>
            )}
        </div>
    );
}
