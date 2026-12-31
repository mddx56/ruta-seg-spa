import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeviceRow, DeviceStatusBadge, DeviceStatusIcon } from "@/components/common/device-row";
import { VehicleTypeBadge } from "@/components/common/vehicle-type-icon";
import { DEVICE_TAB_LABELS, DEVICE_TAB_VALUES, tabIncludes, toDeviceTab } from "@/lib/device-category";
import { cn } from "@/lib/utils";
import { toDeviceDto } from "@/lib/device-selection";
import { countByTab } from "@/pages/maps/lib/fleet-counts";
import { useEndUserView } from "@/pages/maps/lib/use-end-user-view";
import { useFleetVehicleTypes } from "@/pages/maps/lib/use-fleet-vehicle-types";
import { useDeviceStore } from "@/stores/device-store";
import { useFleetFilterStore } from "@/stores/fleet-filter-store";
import { useRealtimeStore } from "@/stores/realtime-store";
import { CategorizedDevice } from "@/types/categorized-device";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useShallow } from "zustand/react/shallow";

interface RealtimeDeviceSelectorProps {
  className?: string;
}

export function RealtimeDeviceSelector({
  className,
}: RealtimeDeviceSelectorProps) {
  const endUser = useEndUserView();
  const { typeOf } = useFleetVehicleTypes(endUser);
  const { all } = useRealtimeStore(
    useShallow((state) => ({ all: state.all })),
  );

  const counts = useMemo(() => countByTab(all), [all]);

  // Fuente única de verdad para el dispositivo seleccionado (persistida)
  const { selectedDevice, setSelectedDevice } = useDeviceStore();
  const selectedImei = selectedDevice?.imei ?? null;

  const [searchQuery, setSearchQuery] = useState("");
  const activeTab = useFleetFilterStore((state) => state.tab);
  const setActiveTab = useFleetFilterStore((state) => state.setTab);

  // ── Acciones ─────────────────────────────────────

  const handleSelectDevice = (device: CategorizedDevice) => {
    setSelectedDevice(toDeviceDto(device));
  };

  const handleClearSelection = () => {
    setSelectedDevice(null);
  };

  // ── Filtrado por búsqueda ────────────────────────

  const filterFn = (d: CategorizedDevice) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      d.imei.toLowerCase().includes(q) ||
      (d.placa && d.placa.toLowerCase().includes(q))
    );
  };

  const displayList = useMemo(() => {
    return all.filter(
      (device) => tabIncludes(activeTab, device.category) && filterFn(device),
    );
  }, [activeTab, all, searchQuery]);

  const selectedFullDevice = useMemo(() => {
    if (!selectedImei) return null;
    return all.find((d) => d.imei === selectedImei);
  }, [selectedImei, all]);

  // ── Vistas ───────────────────────────────────────

  // Vista de dispositivo único
  if (selectedFullDevice) {
    return (
      <div className={cn("flex flex-col h-full p-4", className)}>
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex items-center justify-between p-3 border rounded-md bg-muted/30">
            <div>
              <div className="font-medium text-sm flex items-center gap-2">
                {selectedFullDevice.placa || selectedFullDevice.imei}
                <DeviceStatusBadge category={selectedFullDevice.category} />
              </div>
              <div className="text-xs text-muted-foreground mt-1 flex flex-col gap-0.5">
                <span>
                  {selectedFullDevice.make} {selectedFullDevice.model}{" "}
                  {selectedFullDevice.color
                    ? `• ${selectedFullDevice.color}`
                    : ""}
                </span>
                <span>IMEI: {selectedFullDevice.imei}</span>
              </div>
            </div>
            <Button
              size="sm"
              onClick={handleClearSelection}
              variant="secondary"
            >
              Ver Todos
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Vista de listado
  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="p-2 pb-0">
        <div className="relative flex items-center">
          <Search className="absolute left-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar placa o IMEI..."
            className="pl-9 pr-9 h-9 bg-background/50 text-xs w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 text-muted-foreground hover:text-foreground opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(toDeviceTab(value))}
        className="flex flex-col flex-1 overflow-hidden mt-3 min-h-0"
      >
        <div className="w-full overflow-x-auto scrollbar-hide px-2 pb-2">
          <TabsList className="flex h-9 w-full min-w-[280px] items-center justify-between rounded-lg bg-muted p-0.5 text-muted-foreground">
            {DEVICE_TAB_VALUES.map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                title={DEVICE_TAB_LABELS[tab]}
                aria-label={`${DEVICE_TAB_LABELS[tab]}: ${counts[tab]}`}
                className="flex-1 gap-1.5 px-1 text-xs"
              >
                {tab === "all" ? DEVICE_TAB_LABELS.all : <DeviceStatusIcon category={tab} />}
                {counts[tab]}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="m-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full p-2">
            <div className="space-y-1">
              {displayList.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  No se encontraron vehículos.
                </div>
              ) : (
                displayList.map((device) => {
                  const type = endUser ? typeOf(device) : undefined;
                  return (
                    <DeviceRow
                      key={device.imei}
                      device={device}
                      typeIcon={type && <VehicleTypeBadge type={type} className="size-7" />}
                      onSelect={handleSelectDevice}
                    />
                  );
                })
              )}
            </div>
          </ScrollArea>
        </div>
      </Tabs>
    </div>
  );
}
