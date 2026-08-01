import L from 'leaflet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';

// ... tus imports de componentes layout ...
import { LayoutHeader } from '@/components/custom/layout';
import ThemeSwitch from '@/components/theme-switch';
import { TopNav } from '@/components/top-nav';
import { UserNav } from '@/components/user-nav';
import topNav from '@/data/top-nav';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { RealtimeDeviceSelector } from '@/components/common/realtime-device-selector';
import { ZoomControl } from './components/zoom-control';
import { useDeviceStore } from '@/stores/device-store';
import { useLastPosition } from '@/hooks/use-positions';
import {
    Loader2,
    Clock,
    ChevronDown,
    ChevronUp,
    Map as MapIcon
} from 'lucide-react';
import { DeviceLiveStatusCard } from './components/device-status-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/custom/button';
import { cn } from '@/lib/utils';

// ... configuración del icono de Leaflet ...
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// ... componentes helpers MapUpdater ...
function MapUpdater({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        map.flyTo(center, map.getZoom());
    }, [center, map]);
    return null;
}

import { useRealtimeDevices } from '@/hooks/use-realtime-devices';
import { useRealtimeStore } from '@/stores/realtime-store';

export default function MapsPage() {
    const { selectedDevice } = useDeviceStore();
    const navigate = useNavigate();

    // Iniciar WebSocket y Store de Realtime
    useRealtimeDevices();
    const all = useRealtimeStore((state) => state.all);
    // selectedImei vive solo en device-store (fuente única, persistida)
    const selectedImei = selectedDevice?.imei ?? null;

    // UI State for collapsible card
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [width, setWidth] = useState(320);
    const [isResizing, setIsResizing] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);
    const liveMarkerRef = useRef<L.Marker>(null);

    // Responsive Logic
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

    // Resize Logic
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing || !cardRef.current) return;
            const cardLeft = cardRef.current.getBoundingClientRect().left;
            const newWidth = Math.max(e.clientX - cardLeft, 270);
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

    // Determinar dispositivo seleccionado directamente desde RealtimeStore (Zustand + WebSocket) O(1)
    const selectedFullDevice = useMemo(() => {
        if (!selectedImei) return null;
        return all.find(d => d.imei === selectedImei) || null;
    }, [selectedImei, all]);

    // Fallback: si el WebSocket aún no emitió para este IMEI, usamos la última posición guardada (React Query, polling 10s)
    const { data: lastPosResponse, isFetching: isFetchingLast } = useLastPosition(
        selectedImei && !selectedFullDevice ? selectedImei : null
    );

    // Posición para el marcador: primero WebSocket (tiempo real), luego API fallback
    const livePosition: [number, number] | null = useMemo(() => {
        if (selectedFullDevice) return [selectedFullDevice.latitude, selectedFullDevice.longitude];
        if (lastPosResponse?.data) return [lastPosResponse.data.latitude, lastPosResponse.data.longitude];
        return null;
    }, [selectedFullDevice, lastPosResponse]);

    const toggleCollapse = () => setIsCollapsed(!isCollapsed);


    return (
        <div className="h-screen w-full flex flex-col relative">

            <LayoutHeader className="z-[2000] relative isolate bg-background border-b flex-shrink-0">
                <TopNav links={topNav} />

                {/* Device Info - Left side */}
                {selectedDevice && (
                    <div className="hidden lg:flex ml-4 items-center space-x-3 text-sm">
                        <div className="flex flex-col">
                            <span className="font-semibold text-primary/90 flex items-center gap-1.5 leading-none mb-0.5">
                                {selectedDevice.placa ? `${selectedDevice.placa} - ${(selectedDevice as any).vehicle_model || 'Vehículo'}` : ((selectedDevice as any).vehicle_model || 'Vehículo')}
                                {selectedDevice.make && <span className="text-xs font-normal text-muted-foreground">({selectedDevice.make})</span>}
                            </span>
                            <span className="text-[10px] text-muted-foreground leading-none">
                                {[selectedDevice.color, selectedDevice.year].filter(Boolean).join(' · ') || 'Sin datos adicionales'}
                            </span>
                        </div>
                    </div>
                )}

                <div className="ml-auto flex items-center space-x-4">

                    {/* Mode Toggle - En Vivo / Historial */}
                    <div className="flex items-center rounded-full border border-border bg-muted/50 p-0.5">
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/15 border border-green-500/30 cursor-default">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            <span className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider">En Vivo</span>
                        </div>
                        <button
                            onClick={() => navigate('/history')}
                            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                        >
                            <Clock className="h-3 w-3" />
                            Historial
                        </button>
                    </div>

                    {/* Loading Indicator: WebSocket esperando o fallback API cargando */}
                    <div className="flex items-center justify-center w-6 h-6">
                        {((selectedImei && !selectedFullDevice) || isFetchingLast) && (
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        )}
                    </div>

                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>

            <div className="flex-1 w-full relative">
                {/* Device Selector Card */}
                {!isMobile && isCollapsed ? (
                    <Button
                        variant="secondary"
                        size="icon"
                        className="absolute z-[1002] top-4 left-4 shadow-md bg-background/80 backdrop-blur border border-muted"
                        onClick={toggleCollapse}
                    >
                        <MapIcon className="h-5 w-5" />
                    </Button>
                ) : (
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
                                            Monitoreo en Vivo
                                        </CardTitle>
                                        <span className="text-xs text-muted-foreground">
                                            {selectedDevice ? ((selectedDevice as any).vehicle_model || 'Vehículo') : "Seleccione dispositivo"}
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
                        </CardHeader>

                        {(!isCollapsed || !isMobile) && (
                            <CardContent className="p-0 flex-1 overflow-hidden">
                                <RealtimeDeviceSelector />
                            </CardContent>
                        )}
                    </Card>
                )}

                {/* Tarjeta Flotante: WebSocket (tiempo real) o fallback API (ultima posición guardada) */}
                {selectedFullDevice && (
                    <DeviceLiveStatusCard device={selectedFullDevice} />
                )}

                <MapContainer
                    center={[-17.78629, -63.18117]}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    zoomControl={false}
                >
                    <TileLayer
                        attribution='&copy; OpenStreetMap contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {livePosition && (
                        <>
                            <Marker ref={liveMarkerRef} position={livePosition}>
                            </Marker>
                            <MapUpdater center={livePosition} />
                        </>
                    )}

                    <ZoomControl />
                </MapContainer>
            </div>
        </div>
    );
}