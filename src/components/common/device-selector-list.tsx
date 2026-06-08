import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/custom/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Layers, Folder, Bike } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DeviceDto, deviceService, InstalledDevice, DeviceGroup } from '@/services/device-service';
import { useAuthStore } from '@/stores/auth-store';
import { useDeviceStore } from '@/stores/device-store';
import { cn } from '@/lib/utils';

interface DeviceSelectorListProps {
    onSelect?: (device: DeviceDto) => void;
    className?: string;
}

export function DeviceSelectorList({ onSelect, className }: DeviceSelectorListProps) {
    const { user } = useAuthStore();
    const { selectedDevice, setSelectedDevice } = useDeviceStore();

    const [installedDevices, setInstalledDevices] = useState<InstalledDevice[]>([]);
    const [groups, setGroups] = useState<DeviceGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('devices');

    useEffect(() => {
        const fetchDevices = async () => {
            setLoading(true);
            try {
                if (user?.id) {
                    const data = await deviceService.getUserDevices(user.id);
                    if (data) {
                        setInstalledDevices(data.installed_devices || []);
                        setGroups(data.device_groups || []);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch user devices", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDevices();
    }, [user?.id]);

    // Helper to standardise selection
    const handleSelect = (installed: InstalledDevice) => {
        // Map InstalledDevice to DeviceDto format expected by app
        const deviceDto: DeviceDto = {
            imei: installed.device.imei,
            model: installed.vehicle?.model || '',
            sim_phone_number: '', // Info might be missing in this response
            placa: installed.vehicle?.placa,
            make: installed.vehicle?.make,
            color: (installed.vehicle as any)?.color,
            year: installed.vehicle?.year,
            vehicle_id: installed.vehicle?.id,
            device_type: installed.device.device_type,
        };
        (deviceDto as any).vehicle_model = installed.vehicle?.model;

        // Sync with global store
        setSelectedDevice(deviceDto);

        // Callback
        if (onSelect) {
            onSelect(deviceDto);
        }
    };

    // Filter logic
    const filterDevice = (d: InstalledDevice) => {
        const query = searchQuery.toLowerCase();
        return (d.device.imei.toLowerCase().includes(query)) ||
            (d.vehicle?.placa?.toLowerCase().includes(query)) ||
            (d.vehicle?.model?.toLowerCase().includes(query)) ||
            (d.vehicle?.description?.toLowerCase().includes(query));
    };

    const filteredInstalled = installedDevices.filter(filterDevice);
    const filteredGroups = groups.map(g => ({
        ...g,
        devices: g.devices.filter(filterDevice)
    })).filter(g => g.devices.length > 0);

    if (loading) {
        return <div className="p-4 text-center text-xs text-muted-foreground animate-pulse">Cargando dispositivos...</div>;
    }

    // Si ya hay un dispositivo seleccionado, mostrar la vista de "dispositivo seleccionado"
    if (selectedDevice) {
        return (
            <div className={cn("flex flex-col h-full p-4", className)}>
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="flex items-center justify-between p-3 border rounded-md bg-muted/30">
                        <div>
                            <div className="font-medium text-sm">{selectedDevice.placa || selectedDevice.imei}</div>
                            <div className="text-xs text-muted-foreground">{[selectedDevice.make, (selectedDevice as any).vehicle_model, selectedDevice.color].filter(Boolean).join(' ') || 'Sin detalles'}</div>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedDevice(null)}
                            className="h-7 text-xs hover:bg-background border shadow-sm"
                        >
                            Cambiar
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    // Vista de selección con tabs
    return (
        <div className={cn("flex flex-col h-full", className)}>
            <div className="p-2 pb-0">
                <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Buscar dispositivo..."
                        className="pl-8 h-9 bg-background/50 text-xs"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <TabsList className="w-full rounded-none border-b bg-transparent p-0 grid grid-cols-2 flex-shrink-0 mx-2">
                    <TabsTrigger
                        value="devices"
                        className="rounded-none border-b-2 border-transparent px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-muted/20 transition-all"
                    >
                        <Layers className="mr-2 h-4 w-4" />
                        Dispositivos
                    </TabsTrigger>
                    <TabsTrigger
                        value="groups"
                        className="rounded-none border-b-2 border-transparent px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-muted/20 transition-all"
                    >
                        <Folder className="mr-2 h-4 w-4" />
                        Grupos
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="devices" className="m-0 flex-1 overflow-hidden">
                    <ScrollArea className="h-full p-2">
                        <div className="space-y-1">
                            {filteredInstalled.length === 0 ? (
                                <div className="p-4 text-center text-xs text-muted-foreground">
                                    No se encontraron dispositivos.
                                </div>
                            ) : (
                                filteredInstalled.map(device => (
                                    <DeviceItem
                                        key={device.installation_id}
                                        device={device}
                                        isSelected={false}
                                        onClick={() => handleSelect(device)}
                                    />
                                ))
                            )}
                        </div>
                    </ScrollArea>
                </TabsContent>

                <TabsContent value="groups" className="m-0 flex-1 overflow-hidden">
                    <ScrollArea className="h-full p-2">
                        <div className="space-y-2">
                            {filteredGroups.length === 0 ? (
                                <div className="p-4 text-center text-xs text-muted-foreground">
                                    No se encontraron grupos.
                                </div>
                            ) : (
                                filteredGroups.map(group => (
                                    <div key={group.id} className="space-y-1">
                                        <div className="px-2 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                                            <Folder className="h-3 w-3" />
                                            {group.name} ({group.devices.length})
                                        </div>
                                        {group.devices.map(device => (
                                            <DeviceItem
                                                key={device.installation_id}
                                                device={device}
                                                isSelected={false}
                                                onClick={() => handleSelect(device)}
                                            />
                                        ))}
                                    </div>
                                ))
                            )}
                        </div>
                    </ScrollArea>
                </TabsContent>
            </Tabs>
        </div>
    );
}

function DeviceItem({ device, isSelected, onClick }: { device: InstalledDevice, isSelected: boolean, onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "p-2 text-sm hover:bg-muted cursor-pointer flex items-center justify-between border rounded-md transition-all duration-200",
                isSelected ? "bg-primary/10 border-primary/20" : ""
            )}
        >
            <div className="flex items-center gap-2.5 overflow-hidden">
                <TooltipProvider>
                    <Tooltip delayDuration={300}>
                        <TooltipTrigger asChild>
                            <div className="flex-shrink-0 text-muted-foreground p-1.5 bg-muted/50 rounded-md cursor-help">
                                <Bike className="h-4 w-4" />
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>IMEI: {device.device.imei}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <div className="flex flex-col overflow-hidden">
                    <div className={cn("font-medium text-sm truncate", isSelected ? "font-semibold text-primary" : "")}>
                        {device.vehicle?.placa || device.device.imei}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                        {[device.vehicle?.make, device.vehicle?.model, (device.vehicle as any)?.color].filter(Boolean).join(' ') || 'Sin detalles'}
                    </div>
                </div>
            </div>
            <Button size="sm" variant="outline" className="h-7 px-2 text-[11px] flex-shrink-0">
                Seleccionar
            </Button>
        </div>
    );
}
