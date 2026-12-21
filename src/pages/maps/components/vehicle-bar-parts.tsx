import { LocateFixed, Maximize2, Minimize2, X } from "lucide-react";
import type { ReactNode } from "react";

import { CopyButton } from "@/components/common/copy-button";
import { DeviceStatusBadge } from "@/components/common/device-row";
import { LocationMenu } from "@/components/common/location-menu";
import { VehicleTypeBadge } from "@/components/common/vehicle-type-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CategorizedDevice } from "@/types/categorized-device";
import { useFleetVehicleTypes } from "../lib/use-fleet-vehicle-types";

/** Lo que comparten las dos presentaciones de la barra del vehículo. */
export interface VehicleBarViewProps {
  device: CategorizedDevice;
  following: boolean;
  onToggleFollow: () => void;
  expanded: boolean;
  onToggleExpanded: () => void;
  onClose: () => void;
}

export function vehicleTitle(device: CategorizedDevice): string {
  return device.placa || device.imei;
}

export function VehicleIdentity({
  device,
  iconClassName,
}: {
  device: CategorizedDevice;
  iconClassName: string;
}) {
  const type = useFleetVehicleTypes(true).typeOf(device);
  const title = vehicleTitle(device);
  const details = [device.make, device.model, device.color]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <VehicleTypeBadge type={type} className={iconClassName} />
      <div className="min-w-0">
        <div className="flex items-center gap-1">
          <span className="truncate font-semibold">{title}</span>
          <CopyButton value={title} label={device.placa ? "placa" : "IMEI"} />
          <DeviceStatusBadge category={device.category} />
        </div>
        {details && (
          <p className="truncate text-xs text-muted-foreground">{details}</p>
        )}
      </div>
    </>
  );
}

export function VehicleActions({
  device,
  following,
  onToggleFollow,
  expanded,
  onToggleExpanded,
  onClose,
  stacked,
}: VehicleBarViewProps & { stacked?: boolean }) {
  const point = { latitude: device.latitude, longitude: device.longitude };

  return (
    <div
      className={cn(
        "flex shrink-0",
        stacked ? "flex-col items-stretch gap-1.5" : "items-center",
      )}
    >
      <Button
        variant={following ? "secondary" : stacked ? "outline" : "ghost"}
        size="sm"
        className="h-7 gap-1 px-2 text-xs"
        aria-pressed={following}
        onClick={onToggleFollow}
      >
        <LocateFixed />
        {following ? "Siguiendo" : "Seguir"}
      </Button>
      <div className={cn("flex items-center", stacked && "justify-between")}>
        <LocationMenu point={point} label={vehicleTitle(device)} />
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label={expanded ? "Comprimir detalle" : "Extender detalle"}
          title={expanded ? "Comprimir" : "Extender"}
          onClick={onToggleExpanded}
        >
          {expanded ? <Minimize2 /> : <Maximize2 />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          aria-label="Cerrar detalle"
          onClick={onClose}
        >
          <X />
        </Button>
      </div>
    </div>
  );
}

export function Stat({
  icon,
  label,
  className,
  children,
}: {
  icon: ReactNode;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 text-sm font-medium tabular-nums",
        className,
      )}
      title={label}
    >
      <span className="[&_svg]:size-4" aria-hidden>
        {icon}
      </span>
      <span className="sr-only">{label}: </span>
      {children}
    </div>
  );
}
