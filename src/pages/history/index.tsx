import L from 'leaflet';
import { useEffect, useState, useMemo, useRef } from 'react';
import { MapContainer, Marker, Popup, TileLayer, Polyline, useMap, CircleMarker } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';

import { LayoutHeader } from '@/components/custom/layout';
import ThemeSwitch from '@/components/theme-switch';
import { TopNav } from '@/components/top-nav';
import { UserNav } from '@/components/user-nav';
import topNav from '@/data/top-nav';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { ZoomControl } from '../maps/components/zoom-control';
import { useRouteHistory } from '@/hooks/use-route';
import { Loader2, Clock } from 'lucide-react';
import { RoutePoint, TripData } from '@/types/route-history';
import { useDeviceStore } from '@/stores/device-store';
import { useRealtimeDevices } from '@/hooks/use-realtime-devices';

// Components
import { HistoryFilter } from './components/history-filter';
import { HistoryPlayer } from './components/history-player';
import { EventList } from './components/event-list';

// Custom Marker
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Car Icon for playback
const CarIcon = L.divIcon({
    html: '<div style="background-color: #3b82f6; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5);"></div>',
    className: 'custom-car-icon',
    iconSize: [16, 16],
    iconAnchor: [8, 8]
});

function MapController({
    points,
    selectedPoint,
    shouldFollow
}: {
    points: [number, number][],
    selectedPoint?: [number, number],
    shouldFollow?: boolean
}) {
    const map = useMap();
    const isFirstLoad = useRef(true);
    const lastPointsLength = useRef(0);

    // Fit bounds only on initial load or when route changes significantly
    useEffect(() => {
        if (points.length > 0 && points.length !== lastPointsLength.current) {
            const bounds = L.latLngBounds(points);
            map.fitBounds(bounds, { padding: [50, 50] });
            lastPointsLength.current = points.length;
            isFirstLoad.current = false;
        }
    }, [points, map]);

    // Handle Follow Mode - Use panTo for smooth movement
    useEffect(() => {
        if (selectedPoint && shouldFollow) {
            map.setView(selectedPoint, map.getZoom(), { animate: true, duration: 0.5 });
        }
    }, [selectedPoint, map, shouldFollow]);

    return null;
}

export default function HistoryPage() {
    // Filter State
    const [filter, setFilter] = useState<{ imei: string, start: string, end: string } | null>(null);
    const [followCamera, setFollowCamera] = useState(true); // Default to follow
    const { selectedDevice } = useDeviceStore();
    const navigate = useNavigate();

    // Start Websocket
    useRealtimeDevices();

    // Data Fetching
    const { data: routeResponse, isFetching, isError, error } = useRouteHistory(
        filter?.imei || null,
        filter?.start || null,
        filter?.end || null
    );

    useEffect(() => {
        if (!isFetching && filter) {
            if (isError) {
                const err = error as any;
                if (err?.response?.status === 400 || err?.status === 400) {
                    toast.error('No hay resultados para las fechas seleccionadas', { 
                        id: 'no-history-events',
                        position: 'bottom-center'
                    });
                    return;
                }
            }

            if (routeResponse?.data) {
                if (routeResponse.data.events === null || routeResponse.data.events.length === 0) {
                    toast.error('No hay resultados para las fechas seleccionadas', { 
                        id: 'no-history-events',
                        position: 'bottom-center'
                    });
                }
            }
        }
    }, [isFetching, routeResponse, isError, error, filter]);

    // Playback State
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackIndex, setPlaybackIndex] = useState(0);
    const [playbackSpeed, setPlaybackSpeed] = useState(1); // 1x, 5x, 10x
    const playbackInterval = useRef<NodeJS.Timeout | null>(null);


    // Derived Data
    const ROUTE_COLORS = ['#2563eb', '#16a34a', '#ca8a04', '#9333ea', '#db2777', '#0891b2', '#ea580c'];

    const tripSegments = useMemo(() => {
        if (!routeResponse?.data?.events) return [];
        let tripCount = 0;
        return routeResponse.data.events
            .filter(e => e.type === 'trip' && (e.data as TripData).points?.length)
            .map(e => {
                const trip = e.data as TripData;
                const points = trip.points || [];
                const color = ROUTE_COLORS[tripCount % ROUTE_COLORS.length];
                tripCount++;
                return {
                    positions: points.map(p => [p.latitude, p.longitude] as [number, number]),
                    color,
                    data: trip
                };
            });
    }, [routeResponse]);

    const stopPoints = useMemo(() => {
        if (!routeResponse?.data?.events) return [];
        return routeResponse.data.events
            .filter(e => e.type === 'stop')
            .map(e => e.data as any); // Type assertion or fix StopData interface if needed
    }, [routeResponse]);

    const allPoints = useMemo(() => {
        if (!routeResponse?.data?.events) return [];
        const points: RoutePoint[] = [];
        routeResponse.data.events.forEach(e => {
            if (e.type === 'trip') {
                const trip = e.data as TripData;
                if (trip.points) {
                    points.push(...trip.points);
                }
            }
        });
        return points;
    }, [routeResponse]);

    const allPositions = useMemo(() => {
        return allPoints.map(p => [p.latitude, p.longitude] as [number, number]);
    }, [allPoints]);

    // Playback Logic
    useEffect(() => {
        if (isPlaying) {
            playbackInterval.current = setInterval(() => {
                setPlaybackIndex(prev => {
                    if (prev >= allPoints.length - 1) {
                        setIsPlaying(false);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1000 / playbackSpeed); // Adjust speed
        } else {
            if (playbackInterval.current) {
                clearInterval(playbackInterval.current);
            }
        }
        return () => {
            if (playbackInterval.current) clearInterval(playbackInterval.current);
        };
    }, [isPlaying, playbackSpeed, allPoints.length]);

    const handleFilter = (imei: string, start: Date, end: Date) => {
        setFilter({
            imei,
            start: format(start, 'yyyy-MM-dd HH:mm:ss'),
            end: format(end, 'yyyy-MM-dd HH:mm:ss')
        });
        setPlaybackIndex(0);
        setIsPlaying(false);
    };

    const handleEventClick = (event: any) => {
        // Find the start index of this event in allPoints
        // This is tricky because we flattened the points. 
        // Simple approximation: find the first point with timestamp >= event.start_time
        const startIndex = allPoints.findIndex(p => p.timestamp >= event.start_time);
        if (startIndex !== -1) {
            setPlaybackIndex(startIndex);
            // Optionally auto-play or just jump
        }
    };

    const currentPoint = allPoints[playbackIndex];

    const currentEventIndex = useMemo(() => {
        if (!currentPoint || !routeResponse?.data?.events) return -1;
        return routeResponse.data.events.findIndex(e =>
            e.start_time <= currentPoint.timestamp && e.end_time >= currentPoint.timestamp
        );
    }, [currentPoint, routeResponse]);

    return (
        <div className="h-screen w-full flex flex-col relative overflow-hidden">
            <LayoutHeader className="z-[2000] relative isolate bg-background/95 backdrop-blur border-b flex-shrink-0">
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
                        <button
                            onClick={() => navigate('/maps')}
                            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full rounded-full bg-green-500/50"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            En Vivo
                        </button>
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 cursor-default">
                            <Clock className="h-3.5 w-3.5 text-blue-500" />
                            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Historial</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-center w-6 h-6">
                        {isFetching && (
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        )}
                    </div>
                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>

            <div className="flex-1 w-full relative">
                {/* Components Overlay */}
                <HistoryFilter onFilter={handleFilter} isLoading={isFetching} />

                {routeResponse?.data?.events && (
                    <EventList
                        events={routeResponse.data.events}
                        onEventClick={handleEventClick}
                        currentEventIndex={currentEventIndex}
                    />
                )}

                {allPoints.length > 0 && (
                    <HistoryPlayer
                        isPlaying={isPlaying}
                        onPlayPause={() => setIsPlaying(!isPlaying)}
                        progress={playbackIndex}
                        maxProgress={allPoints.length - 1}
                        onSeek={setPlaybackIndex}
                        speed={playbackSpeed}
                        onSpeedChange={setPlaybackSpeed}
                        currentTime={currentPoint?.timestamp}
                        followCamera={followCamera}
                        onToggleFollow={() => setFollowCamera(!followCamera)}
                    />
                )}

                <MapContainer
                    center={[-17.7833, -63.1821]} // Santa Cruz Default
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    zoomControl={false}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {tripSegments.map((segment, index) => (
                        <Polyline
                            key={`trip-${index}`}
                            positions={segment.positions}
                            color={segment.color}
                            weight={5}
                            opacity={0.8}
                        />
                    ))}

                    {stopPoints.map((stop, index) => (
                        <CircleMarker
                            key={`stop-${index}`}
                            center={[stop.latitude, stop.longitude]}
                            radius={6}
                            fillOpacity={0.9}
                            fillColor="#ef4444" // Red for stops
                            stroke={false}
                        >
                            <Popup>
                                <div className="text-xs">
                                    <strong>Parada</strong><br />
                                    <strong>Inicio:</strong> {format(new Date(stop.start_time), 'HH:mm:ss')}<br />
                                    <strong>Fin:</strong> {format(new Date(stop.end_time), 'HH:mm:ss')}<br />
                                    <strong>Duración:</strong> {stop.duration}
                                </div>
                            </Popup>
                        </CircleMarker>
                    ))}

                    {/* Start Marker - First point of first trip */}
                    {tripSegments.length > 0 && tripSegments[0].positions.length > 0 && (
                        <Marker position={tripSegments[0].positions[0]} icon={DefaultIcon}>
                            <Popup>Inicio: {routeResponse?.data?.date}</Popup>
                        </Marker>
                    )}

                    {/* End Marker - Last point of last trip */}
                    {tripSegments.length > 0 && (
                        <Marker
                            position={tripSegments[tripSegments.length - 1].positions[tripSegments[tripSegments.length - 1].positions.length - 1]}
                            icon={DefaultIcon}
                        >
                            <Popup>Fin del recorrido</Popup>
                        </Marker>
                    )}

                    {/* Moving Marker */}
                    {currentPoint && (
                        <Marker
                            position={[currentPoint.latitude, currentPoint.longitude]}
                            icon={CarIcon}
                            zIndexOffset={1000}
                        >
                            <Popup>
                                <div className="text-xs">
                                    <strong>Hora:</strong> {format(new Date(currentPoint.timestamp), 'HH:mm:ss')}<br />
                                    <strong>Velocidad:</strong> {currentPoint.speed} km/h<br />
                                    <strong>Bat:</strong> {currentPoint.battery_level}%
                                </div>
                            </Popup>
                        </Marker>
                    )}

                    <MapController
                        points={allPositions}
                        selectedPoint={currentPoint ? [currentPoint.latitude, currentPoint.longitude] : undefined}
                        shouldFollow={followCamera}
                    />

                    <ZoomControl />
                </MapContainer>
            </div>
        </div>
    );
}

