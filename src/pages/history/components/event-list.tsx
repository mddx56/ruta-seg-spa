import { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/custom/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AddressText } from '@/components/common/address-text';
import { LocationMenu } from '@/components/common/location-menu';
import type { GeoPoint } from '@/lib/google-maps';
import { StopData, TimelineEvent, TripData } from '@/types/route-history';
import { ChevronDown, ChevronUp, PlayCircle, PauseCircle, Moon, List } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

/** Dónde ocurrió: la parada, o el inicio del viaje. */
function eventPoint(event: TimelineEvent): GeoPoint | null {
    if (event.type === 'stop') {
        const stop = event.data as StopData;
        return { latitude: stop.latitude, longitude: stop.longitude };
    }
    const first = (event.data as TripData).points?.[0];
    return event.type === 'trip' && first ? { latitude: first.latitude, longitude: first.longitude } : null;
}

interface EventListProps {
    events: TimelineEvent[];
    onEventClick: (event: TimelineEvent) => void;
    currentEventIndex?: number;
}

export function EventList({ events, onEventClick, currentEventIndex }: EventListProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [width, setWidth] = useState(300);
    const [isResizing, setIsResizing] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);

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
            const cardRight = cardRef.current.getBoundingClientRect().right;
            const newWidth = Math.max(cardRight - e.clientX, 270);
            const maxWidth = Math.min(500, window.innerWidth - 20);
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

    const toggleCollapse = () => setIsCollapsed(!isCollapsed);

    const getIcon = (type: string) => {
        switch (type) {
            case 'trip': return <PlayCircle className="h-4 w-4 text-green-500" />;
            case 'stop': return <PauseCircle className="h-4 w-4 text-red-500" />;
            case 'gap': return <Moon className="h-4 w-4 text-orange-500" />;
            default: return <List className="h-4 w-4" />;
        }
    };

    const getTitle = (e: TimelineEvent) => {
        if (e.type === 'trip') {
            const data = e.data as TripData;
            return `Viaje (${Math.round(data.distance_km * 100) / 100} km)`;
        } else if (e.type === 'stop') {
            return `Parada`;
        } else {
            return 'Sleep';
        }
    };

    if (!isMobile && isCollapsed) {
        return (
            <Button
                variant="secondary"
                size="icon"
                className="absolute z-[1002] top-4 right-4 shadow-md bg-background/80 backdrop-blur border border-muted"
                onClick={toggleCollapse}
            >
                <List className="h-5 w-5" />
            </Button>
        );
    }

    return (
        <Card
            ref={cardRef}
            style={!isMobile ? { width: `${width}px` } : undefined}
            className={cn(
                "absolute z-[1002] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-xl border-muted/40 transition-all duration-300 flex flex-col",
                "md:top-4 md:right-4 md:left-auto md:bottom-4 md:h-auto md:rounded-xl md:border",
                "bottom-0 left-0 right-0 w-full rounded-t-xl rounded-b-none border-t border-x-0 border-b-0",
                isCollapsed && isMobile ? "h-16" : "h-[50vh] md:h-auto"
            )}
        >
            {!isMobile && (
                <div
                    className="absolute left-0 top-0 bottom-0 w-1 cursor-ew-resize hover:bg-primary/50 transition-colors z-50"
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
                            <List size={18} />
                        </div>
                        <div>
                            <CardTitle className="text-sm font-medium">Eventos</CardTitle>
                            <span className="text-xs text-muted-foreground">{events.length} registrados</span>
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
                    <ScrollArea className="h-full">
                        <div className="divide-y divide-border/50 pb-4">
                            {events.map((e, i) => (
                                <div
                                    key={i}
                                    className={cn(
                                        "p-3 text-sm cursor-pointer hover:bg-muted/60 transition-all flex items-start gap-3",
                                        currentEventIndex === i && "bg-primary/10 border-l-4 border-primary pl-2"
                                    )}
                                    onClick={() => onEventClick(e)}
                                >
                                    <div className="mt-0.5">{getIcon(e.type)}</div>
                                    <div className="flex-1 space-y-1">
                                        <div className="font-medium flex justify-between">
                                            <span>{getTitle(e)}</span>
                                            <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm">
                                                {e.duration}
                                            </span>
                                        </div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                                            {format(new Date(e.start_time), 'HH:mm')} - {format(new Date(e.end_time), 'HH:mm')}
                                        </div>
                                        {e.type === 'trip' && (
                                            <div className="text-xs text-muted-foreground">
                                                Max: {(e.data as TripData).max_speed} km/h
                                            </div>
                                        )}
                                        {e.type === 'stop' && (
                                            <AddressText
                                                point={{ latitude: (e.data as StopData).latitude, longitude: (e.data as StopData).longitude }}
                                                known={(e.data as StopData).address}
                                            />
                                        )}
                                    </div>
                                    {eventPoint(e) && (
                                        <div onClick={(click) => click.stopPropagation()}>
                                            <LocationMenu point={eventPoint(e) as GeoPoint} label={getTitle(e)} />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                </CardContent>
            )}
        </Card>
    );
}
