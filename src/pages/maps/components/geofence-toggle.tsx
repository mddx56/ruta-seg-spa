import { MapPinned } from "lucide-react";
import { useEffect, useMemo } from "react";

import { useMapInstance } from "@/components/map/base-map";
import { fitToGeofence, GeofenceLayer } from "@/components/map/geofence-layer";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useGeofenceView } from "@/stores/geofence-view-store";
import { useActiveGeofences } from "../lib/use-active-geofences";
import { GeofenceList } from "./geofence-list";

interface GeofenceToggleProps {
  /** Falso cuando otro lugar (el menú lateral) ya ofrece el selector. */
  showSelector?: boolean;
}

/** Dibuja las geocercas elegidas, atiende los pedidos de enfoque y ofrece el selector del mapa. */
export function GeofenceToggle({ showSelector = true }: GeofenceToggleProps) {
  const map = useMapInstance();
  const geofences = useActiveGeofences();
  const selected = useGeofenceView((state) => state.selected);
  const focusRequest = useGeofenceView((state) => state.focusRequest);
  const show = useGeofenceView((state) => state.show);
  const clearFocus = useGeofenceView((state) => state.clearFocus);

  const shown = useMemo(
    () => geofences.filter((geofence) => selected.has(geofence.id)),
    [geofences, selected],
  );

  useEffect(() => {
    const target = geofences.find((geofence) => geofence.id === focusRequest);
    if (!map || !target) return;
    show(target.id);
    fitToGeofence(map, target);
    clearFocus();
  }, [map, geofences, focusRequest, show, clearFocus]);

  return (
    <>
      <GeofenceLayer geofences={shown} />
      {showSelector && (
        <Popover>
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <Button
                    variant={shown.length > 0 ? "default" : "secondary"}
                    size="icon"
                    className="absolute right-4 top-4 z-[1000] size-10 rounded-full shadow-md"
                    aria-label={`Geocercas (${shown.length} visibles)`}
                  >
                    <MapPinned />
                    {shown.length > 0 && (
                      <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-medium text-background">
                        {shown.length}
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent side="left">Geocercas</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <PopoverContent align="end" className="z-[1001] w-72 p-2">
            <GeofenceList geofences={geofences} />
          </PopoverContent>
        </Popover>
      )}
    </>
  );
}
