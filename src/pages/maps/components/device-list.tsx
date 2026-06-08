import { useEffect, useState, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { deviceService, DeviceDto } from '@/services/device-service';
import { userService } from '@/services/user-service';
import { Search, User, ChevronDown, ChevronUp, Map as MapIcon, Bike, Smartphone } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Button } from '@/components/custom/button';

interface UserData {
    id: string;
    name: string;
    email: string;
}

export function DeviceList({
    onDeviceSelect,
    selectedDeviceId
}: {
    onDeviceSelect?: (device: DeviceDto) => void,
    selectedDeviceId?: string | null
}) {
    const [devices, setDevices] = useState<DeviceDto[]>([]);
    const [filteredDevices, setFilteredDevices] = useState<DeviceDto[]>([]);

    const [users, setUsers] = useState<UserData[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<UserData[]>([]);

    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('devices');

    // Remote selectedUserId is still local for now unless needed
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    const [width, setWidth] = useState(320); // Default smaller width
    const [isResizing, setIsResizing] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const checkMobile = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            if (mobile) {
                setIsCollapsed(true);
            } else {
                setIsCollapsed(false);
            }
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing || !cardRef.current) return;

            const cardLeft = cardRef.current.getBoundingClientRect().left;
            const newWidth = Math.max(e.clientX - cardLeft, 250);
            const maxWidth = Math.min(500, window.innerWidth - cardLeft - 20);
            setWidth(Math.min(newWidth, maxWidth));
        };

        const handleMouseUp = () => {
            setIsResizing(false);
            document.body.style.cursor = 'default';
        };

        if (isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'ew-resize';
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const deviceData = await deviceService.getAllSimple();
                setDevices(deviceData);
                setFilteredDevices(deviceData);

                const userResponse = await userService.getUsers(1, 100);
                if (userResponse && Array.isArray(userResponse.data)) {
                    setUsers(userResponse.data);
                    setFilteredUsers(userResponse.data);
                }
            } catch (error) {
                console.error('Failed to fetch data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        const lowerQuery = searchQuery.toLowerCase();

        if (activeTab === 'devices') {
            const filtered = devices.filter(device => {
                const matchesSearch = ((device as any).vehicle_model?.toLowerCase() || '').includes(lowerQuery) ||
                    (device.sim_phone_number?.toLowerCase() || '').includes(lowerQuery) ||
                    (device.imei?.toLowerCase() || '').includes(lowerQuery);

                return matchesSearch;
            });
            setFilteredDevices(filtered);
        } else {
            const filtered = users.filter(user =>
                (user.name?.toLowerCase() || '').includes(lowerQuery)
            );
            setFilteredUsers(filtered);
        }
    }, [searchQuery, devices, users, activeTab]);

    const toggleCollapse = () => setIsCollapsed(!isCollapsed);

    if (!isMobile && isCollapsed) {
        return (
            <Button
                variant="secondary"
                size="icon"
                className="absolute z-[1002] top-4 left-4 shadow-md bg-background/80 backdrop-blur border border-muted"
                onClick={toggleCollapse}
            >
                <MapIcon className="h-5 w-5" />
            </Button>
        );
    }

    return (
        <Card
            ref={cardRef}
            style={!isMobile ? { width: `${width}px` } : undefined}
            className={cn(
                "absolute z-[1002] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-xl border-muted/40 transition-all duration-300 flex flex-col",
                "md:top-4 md:left-4 md:bottom-4 md:h-auto md:rounded-xl md:border",
                "bottom-0 left-0 right-0 w-full rounded-t-xl rounded-b-none border-t border-x-0 border-b-0",
                isCollapsed && isMobile ? "h-16" : "h-[60vh] md:h-auto"
            )}
        >
            {!isMobile && (
                <div
                    className="absolute right-0 top-0 bottom-0 w-1 cursor-ew-resize hover:bg-primary/50 transition-colors z-50"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        setIsResizing(true);
                    }}
                />
            )}

            <CardHeader className={cn("p-4 pb-2 space-y-3 flex-shrink-0", isMobile && "cursor-pointer")} onClick={() => isMobile && toggleCollapse()}>
                {isMobile && (
                    <div className="w-full flex justify-center -mt-2 mb-1">
                        <div className="w-16 h-1.5 rounded-full bg-muted-foreground/30" />
                    </div>
                )}

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-primary/10 rounded-full text-primary">
                            <MapIcon size={18} />
                        </div>
                        <div>
                            <CardTitle className="text-sm font-medium">
                                {activeTab === 'devices' ? 'Dispositivos' : 'Usuarios'}
                            </CardTitle>
                            <span className="text-xs text-muted-foreground">
                                {activeTab === 'devices' ? filteredDevices.length : filteredUsers.length} resultados
                            </span>
                        </div>
                    </div>

                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => {
                        e.stopPropagation();
                        toggleCollapse();
                    }}>
                        {isCollapsed ? <ChevronUp className="h-4 w-4" /> : (
                            isMobile ? <ChevronDown className="h-4 w-4" /> : <ChevronDown className="h-4 w-4 rotate-90" />
                        )}
                    </Button>
                </div>

                {(!isCollapsed || !isMobile) && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200" onClick={(e) => e.stopPropagation()}>
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder={activeTab === 'devices' ? "Buscar imei/modelo/sim..." : "Buscar usuario..."}
                                className="pl-8 h-9 bg-background/50"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                )}
            </CardHeader>

            {(!isCollapsed || !isMobile) && (
                <CardContent className="p-0 flex-1 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
                    <Tabs defaultValue="devices" className="w-full h-full flex flex-col" onValueChange={setActiveTab}>
                        <TabsList className="w-full rounded-none border-b bg-transparent p-0 grid grid-cols-2 flex-shrink-0">
                            <TabsTrigger
                                value="users"
                                className="rounded-none border-b-2 border-transparent px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-muted/20 transition-all"
                            >
                                <User className="mr-2 h-4 w-4" />
                                Usuarios
                            </TabsTrigger>
                            <TabsTrigger
                                value="devices"
                                className="rounded-none border-b-2 border-transparent px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-muted/20 transition-all"
                            >
                                <Smartphone className="mr-2 h-4 w-4" />
                                Dispositivos
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="users" className="m-0 focus-visible:ring-0 flex-1 overflow-hidden">
                            <ScrollArea className="h-full">
                                {loading ? (
                                    <div className="p-8 text-center text-sm text-muted-foreground animate-pulse">Cargando usuarios...</div>
                                ) : filteredUsers.length === 0 ? (
                                    <div className="p-8 text-center text-sm text-muted-foreground">No se encontraron usuarios.</div>
                                ) : (
                                    <div className="divide-y divide-border/50 pb-4">
                                        {filteredUsers.map((user) => (
                                            <div
                                                key={user.id}
                                                onClick={() => setSelectedUserId(user.id)}
                                                className={cn(
                                                    "flex items-center justify-between p-3 cursor-pointer transition-all duration-200 hover:bg-muted/60",
                                                    selectedUserId === user.id ? "bg-primary/10 border-l-4 border-primary pl-2" : "pl-3"
                                                )}
                                            >
                                                <div className="flex flex-col gap-1">
                                                    <span className={cn("text-sm transition-colors", selectedUserId === user.id ? "font-semibold text-primary" : "font-medium")}>
                                                        {user.name}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground truncate max-w-[200px]">{user.email}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </ScrollArea>
                        </TabsContent>

                        <TabsContent value="devices" className="m-0 focus-visible:ring-0 flex-1 overflow-hidden">
                            <ScrollArea className="h-full">
                                {loading ? (
                                    <div className="p-8 text-center text-sm text-muted-foreground animate-pulse">Cargando dispositivos...</div>
                                ) : filteredDevices.length === 0 ? (
                                    <div className="p-8 text-center text-sm text-muted-foreground">No se encontraron dispositivos.</div>
                                ) : (
                                    <div className="divide-y divide-border/50 pb-4">
                                        {Array.isArray(filteredDevices) && filteredDevices.map((device) => (
                                            <div
                                                key={device.imei}
                                                onClick={() => onDeviceSelect?.(device)}
                                                className={cn(
                                                    "flex items-center justify-between p-2 cursor-pointer transition-all duration-200 hover:bg-muted/60",
                                                    selectedDeviceId === device.imei ? "bg-primary/10 border-l-4 border-primary pl-2" : "pl-2"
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
                                                            <p>IMEI: {device.imei}</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>

                                                <div className="flex flex-col overflow-hidden">
                                                    <div className={cn("font-medium text-sm truncate", selectedDeviceId === device.imei ? "font-semibold text-primary" : "")}>
                                                        {device.placa || device.imei || 'Sin identificar'}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground truncate">
                                                        {[device.make, (device as any).vehicle_model, device.color].filter(Boolean).join(' ') || 'Sin detalles'}
                                                    </div>
                                                </div>
                                            </div>
                                                {/* <div className="flex flex-col items-end gap-1">
                                                    <span className={cn(
                                                        "text-[10px] px-1.5 py-0.5 rounded font-medium",
                                                        device.status ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"
                                                    )}>
                                                        {device.status ? 'Activo' : 'Inactivo'}
                                                    </span>
                                                </div> */}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </ScrollArea>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            )}
        </Card>
    );
}
