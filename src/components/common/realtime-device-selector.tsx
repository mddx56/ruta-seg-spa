import { useState, useMemo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/custom/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, WifiOff, Power, Gauge, Radio, X } from 'lucide-react';
import { useRealtimeStore } from '@/stores/realtime-store';
import { useDeviceStore } from '@/stores/device-store';
import { CategorizedDevice } from '@/types/categorized-device';
import { cn } from '@/lib/utils';
import { DeviceDto } from '@/services/device-service';

interface RealtimeDeviceSelectorProps {
    className?: string;
}

export function RealtimeDeviceSelector({ className }: RealtimeDeviceSelectorProps) {
    const { 
        all, live, idling, parked, offline, 
        selectedImei, selectDevice 
    } = useRealtimeStore();
    
    // Store global para navegar al historial u otras vistas compartidas
    const { setSelectedDevice } = useDeviceStore();

    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | 'live' | 'idling' | 'parked' | 'offline'>('all');

    // ── Acciones ─────────────────────────────────────
    
    const handleSelectDevice = (device: CategorizedDevice) => {
        // Selecciona en el mapa local de Realtime
        selectDevice(device.imei);
        
        // Sincronizar con el store global para que si el usuario va al historial funcione.
        const globalDto: DeviceDto = {
            imei: device.imei,
            model: device.model || '',
            make: device.make || '',
            color: device.color || '',
            placa: device.placa,
        };
        setSelectedDevice(globalDto);
    };

    const handleClearSelection = () => {
        selectDevice(null);
        setSelectedDevice(null);
    };

    // ── Filtrado por búsqueda ────────────────────────
    
    const filterFn = (d: CategorizedDevice) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return d.imei.toLowerCase().includes(q) || (d.placa && d.placa.toLowerCase().includes(q));
    };

    const displayList = useMemo(() => {
        let list: CategorizedDevice[] = [];
        if (activeTab === 'all') list = all;
        if (activeTab === 'live') list = live;
        if (activeTab === 'idling') list = idling;
        if (activeTab === 'parked') list = [...parked, ...offline];
        
        return list.filter(filterFn);
    }, [activeTab, all, live, idling, parked, offline, searchQuery]);

    const selectedFullDevice = useMemo(() => {
        if (!selectedImei) return null;
        return all.find(d => d.imei === selectedImei);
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
                                <StatusBadge category={selectedFullDevice.category} />
                            </div>
                            <div className="text-xs text-muted-foreground mt-1 flex flex-col gap-0.5">
                                <span>{selectedFullDevice.make} {selectedFullDevice.model} {selectedFullDevice.color ? `• ${selectedFullDevice.color}` : ''}</span>
                                <span>IMEI: {selectedFullDevice.imei}</span>
                            </div>
                        </div>
                        <Button
                            variant="default"
                            size="sm"
                            onClick={handleClearSelection}
                            className="h-7 text-xs bg-primary/20 text-primary hover:bg-primary/30"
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
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 text-muted-foreground hover:text-foreground opacity-70 hover:opacity-100"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="flex flex-col flex-1 overflow-hidden mt-3 min-h-0">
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
                                displayList.map(device => (
                                    <DeviceItem
                                        key={device.imei}
                                        device={device}
                                        onClick={() => handleSelectDevice(device)}
                                    />
                                ))
                            )}
                        </div>
                    </ScrollArea>
                </div>
            </Tabs>
        </div>
    );
}

function StatusBadge({ category }: { category: CategorizedDevice['category'] }) {
    switch(category) {
        case 'live': return <span className="flex h-2 w-2 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.8)]" />
        case 'idling': return <span className="flex h-2 w-2 rounded-full bg-blue-500" />
        case 'parked': return <span className="flex h-2 w-2 rounded-full bg-red-500" />
        case 'offline': return <span className="flex h-2 w-2 rounded-full bg-gray-500" />
    }
}

function CategoryIcon({ category }: { category: CategorizedDevice['category'] }) {
    switch(category) {
        case 'live': return <Gauge className="h-4 w-4 text-green-500" />
        case 'idling': return <Radio className="h-4 w-4 text-blue-500" />
        case 'parked': return <Power className="h-4 w-4 text-red-500" />
        case 'offline': return <WifiOff className="h-4 w-4 text-gray-400" />
    }
}

function CategoryBadge({ category }: { category: CategorizedDevice['category'] }) {
    switch(category) {
        case 'live': return <span className="bg-green-500/15 text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded text-[9px] font-semibold tracking-wider uppercase">En Vivo</span>
        case 'idling': return <span className="bg-blue-500/15 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded text-[9px] font-semibold tracking-wider uppercase">Detenido</span>
        case 'parked': return <span className="bg-red-500/15 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded text-[9px] font-semibold tracking-wider uppercase">Apagado</span>
        case 'offline': return <span className="bg-gray-500/15 text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded text-[9px] font-semibold tracking-wider uppercase">Offline</span>
    }
}

function DeviceItem({ device, onClick }: { device: CategorizedDevice, onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            className="p-2 text-sm hover:bg-muted cursor-pointer flex items-center justify-between border rounded-md transition-all duration-200"
        >
            <div className="flex items-center gap-3 overflow-hidden">
                <div className="flex-shrink-0 p-1.5 bg-muted/50 rounded-md">
                    <CategoryIcon category={device.category} />
                </div>
                <div className="flex flex-col overflow-hidden">
                    <div className="font-medium text-sm truncate flex items-center gap-1.5">
                        {device.placa || device.imei}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate">
                        {device.make} {device.model} {device.color ? `(${device.color})` : ''}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate flex items-center gap-1.5 mt-0.5">
                        <CategoryBadge category={device.category} />
                        {device.category !== 'offline' && <span>• {device.speed} km/h</span>}
                        {device.battery > 0 && <span>• {device.battery}%</span>}
                    </div>
                </div>
            </div>
            <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] flex-shrink-0">
                Seleccionar
            </Button>
        </div>
    );
}
