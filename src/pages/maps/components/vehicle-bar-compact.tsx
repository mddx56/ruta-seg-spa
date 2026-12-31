import { Battery, Clock, Gauge, Navigation, Zap, ZapOff } from "lucide-react";

import { AddressText } from "@/components/common/address-text";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useDraggableCard } from "@/hooks/use-draggable-card";
import { useNow } from "@/hooks/use-now";
import { compassPoint } from "@/lib/compass";
import { currentSpeed, ignitionLabel } from "@/lib/device-category";
import { formatAgo } from "@/lib/format-ago";
import { lastSeenDate } from "@/lib/last-seen";
import { cn } from "@/lib/utils";
import { usePreferences } from "@/stores/preferences-store";
import { batteryTone } from "./device-detail";
import {
  Stat,
  VehicleActions,
  VehicleIdentity,
  type VehicleBarViewProps,
} from "./vehicle-bar-parts";

/** Presentación comprimida: tarjeta que se arrastra por el mapa y recuerda dónde la dejaste. */
export function VehicleBarCompact(props: VehicleBarViewProps) {
  const { device } = props;
  const now = useNow();
  const position = usePreferences((state) => state.vehicleBarPosition);
  const setPosition = usePreferences((state) => state.setVehicleBarPosition);
  const { cardRef, style, isDragging, handleProps } = useDraggableCard({
    position,
    onMove: setPosition,
  });

  return (
    <Card
      ref={cardRef}
      style={style}
      className={cn(
        "absolute left-1/2 top-4 z-[1000] w-[27rem] max-w-[calc(100%-2rem)] -translate-x-1/2 gap-2 bg-background/95 p-3 shadow-xl backdrop-blur",
        isDragging
          ? "cursor-move select-none shadow-2xl"
          : "animate-in fade-in slide-in-from-top-2",
      )}
    >
      <div
        {...handleProps}
        title="Arrastra para mover · doble clic para centrar"
        className="group/handle -mt-1 flex touch-none flex-col gap-1.5"
      >
        <span
          className={cn(
            "mx-auto h-1 w-10 rounded-full bg-muted-foreground/25 transition-colors group-hover/handle:bg-muted-foreground/50",
            isDragging && "bg-muted-foreground/60",
          )}
          aria-hidden
        />
        <div className="flex items-center gap-2">
          <VehicleIdentity device={device} iconClassName="size-9" />
          <div className="ml-auto">
            <VehicleActions {...props} />
          </div>
        </div>
      </div>

      <Separator />

      <dl className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <Stat icon={<Gauge />} label="Velocidad">
          {Math.round(currentSpeed(device))}{" "}
          <span className="text-xs font-normal text-muted-foreground">
            km/h
          </span>
        </Stat>
        <Stat
          icon={<Battery />}
          label="Batería"
          className={batteryTone(device.battery)}
        >
          {device.battery}%
        </Stat>
        <Stat icon={<Navigation />} label="Rumbo">
          {compassPoint(device.course)}
        </Stat>
        <Stat
          icon={device.ignition ? <Zap /> : <ZapOff />}
          label="Motor"
          className={cn(!device.ignition && "text-muted-foreground")}
        >
          {ignitionLabel(device.ignition)}
        </Stat>
        <Stat icon={<Clock />} label="Último envío">
          {formatAgo(lastSeenDate(device), now)}
        </Stat>
      </dl>

      <AddressText
        point={{ latitude: device.latitude, longitude: device.longitude }}
        className="line-clamp-1 text-xs text-muted-foreground"
      />
    </Card>
  );
}
