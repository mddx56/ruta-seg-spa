import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeviceRow, DeviceStatusBadge } from "@/components/common/device-row";
import { VehicleTypeBadge } from "@/components/common/vehicle-type-icon";
import { toDeviceTab } from "@/lib/device-category";
import { cn } from "@/lib/utils";
import { toDeviceDto } from "@/lib/device-selection";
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

  const { live, idling, parked, offline } = useMemo(
    () => ({
      live: all.filter((d) => d.category === "live"),
      idling: all.filter((d) => d.category === "idling"),
      parked: all.filter((d) => d.category === "parked"),
      offline: all.filter((d) => d.category === "offline"),
    }),
    [all],
  );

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
    let list: CategorizedDevice[] = [];
    if (activeTab === "all") list = all;
    if (activeTab === "live") list = live;
    if (activeTab === "idling") list = idling;
    if (activeTab === "parked") list = [...parked, ...offline];

    return list.filter(filterFn);
  }, [activeTab, all, live, idling, parked, offline, searchQuery]);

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
            <TabsTrigger
              value="all"
              className="flex-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] sm:text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow"
            >
              Todos ({all.length})
            </TabsTrigger>
            <TabsTrigger
              value="live"
              className="flex-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] sm:text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-green-500/15 data-[state=active]:text-green-600 dark:data-[state=active]:text-green-400"
            >
              En Vivo ({live.length})
            </TabsTrigger>
            <TabsTrigger
              value="idling"
              className="flex-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] sm:text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-blue-500/15 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400"
            >
              Detenido ({idling.length})
            </TabsTrigger>
            <TabsTrigger
              value="parked"
              className="flex-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] sm:text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-red-500/15 data-[state=active]:text-red-600 dark:data-[state=active]:text-red-400"
            >
              Apagado ({parked.length + offline.length})
            </TabsTrigger>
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
