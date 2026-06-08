import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/custom/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Map as MapIcon, ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RealtimeDeviceSelector } from '@/components/common/realtime-device-selector';
import { useDeviceStore } from '@/stores/device-store';

import { DatePickerWithRange } from '@/components/custom/date-range-picker';
import { DateRange } from 'react-day-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface HistoryFilterProps {
    onFilter: (imei: string, start: Date, end: Date) => void;
    isLoading?: boolean;
}

export function HistoryFilter({ onFilter, isLoading }: HistoryFilterProps) {
    const { selectedDevice, setSelectedDevice } = useDeviceStore();

    // Date Range State
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: new Date(),
        to: new Date(),
    });

    const [startTime, setStartTime] = useState('00:00');
    const [endTime, setEndTime] = useState('23:59');

    // Filter Type State
    const [filterType, setFilterType] = useState<string>('hoy');

    // UI State (copied from DeviceList)
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [width, setWidth] = useState(320);
    const [isResizing, setIsResizing] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);

    // Initial Date Setup
    useEffect(() => {
        // Default is already set in state init, but we can ensure it's today
        const today = new Date();
        if (!dateRange?.from) {
            setDateRange({ from: today, to: today });
        }
    }, []);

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

    const handleApply = () => {
        if (!selectedDevice) return;

        let start: Date;
        let end: Date;

        const now = new Date();

        if (filterType === 'hoy') {
            start = new Date();
            start.setHours(0, 0, 0, 0);
            end = new Date();
            end.setHours(23, 59, 59, 999);
        } else if (filterType === 'ayer') {
            start = new Date();
            start.setDate(now.getDate() - 1);
            start.setHours(0, 0, 0, 0);
            end = new Date();
            end.setDate(now.getDate() - 1);
            end.setHours(23, 59, 59, 999);
        } else if (filterType === 'anteayer') {
            start = new Date();
            start.setDate(now.getDate() - 2);
            start.setHours(0, 0, 0, 0);
            end = new Date();
            end.setDate(now.getDate() - 2);
            end.setHours(23, 59, 59, 999);
        } else if (filterType === '1hora') {
            end = new Date();
            start = new Date();
            start.setHours(now.getHours() - 1);
        } else {
            if (!dateRange?.from || !dateRange?.to) return;
            start = new Date(dateRange.from);
            const [sh, sm] = startTime.split(':').map(Number);
            start.setHours(sh, sm, 0);

            end = new Date(dateRange.to);
            const [eh, em] = endTime.split(':').map(Number);
            end.setHours(eh, em, 59);
        }

        try {
            onFilter(selectedDevice.imei, start, end);
        } catch (e) {
            console.error("Invalid input");
        }
    };

    const toggleCollapse = () => setIsCollapsed(!isCollapsed);

    // Collapsed State for Desktop (Button)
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
                "md:top-4 md:left-4 md:right-auto md:bottom-auto md:h-auto md:rounded-xl md:border",
                "bottom-0 left-0 right-0 w-full rounded-t-xl rounded-b-none border-t border-x-0 border-b-0",
                isCollapsed && isMobile ? "h-16" : "h-[65vh] md:h-auto"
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
                                Historial de Ruta
                            </CardTitle>
                            <span className="text-xs text-muted-foreground">
                                {selectedDevice ? selectedDevice.placa || selectedDevice.imei : "Seleccione dispositivo"}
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
                <CardContent className={cn("flex-1 overflow-hidden flex flex-col", !selectedDevice ? "p-0" : "p-4 pt-0 space-y-4")}>

                    {/* Device Selection */}
                    {!selectedDevice ? (
                        <RealtimeDeviceSelector />
                    ) : (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center justify-between p-3 border rounded-md bg-muted/30">
                                <div>
                                    <div className="font-medium text-sm">{selectedDevice.placa || selectedDevice.imei}</div>
                                    <div className="text-xs text-muted-foreground">{[selectedDevice.make, (selectedDevice as any).vehicle_model, selectedDevice.color].filter(Boolean).join(' ') || 'Sin detalles'}</div>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedDevice(null)} className="h-7 text-xs hover:bg-background border shadow-sm">
                                    Cambiar
                                </Button>
                            </div>

                            <div className="space-y-3">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium text-muted-foreground">Filtro Rápido</Label>
                                    <Select value={filterType} onValueChange={setFilterType}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Seleccione un filtro" />
                                        </SelectTrigger>
                                        <SelectContent className="z-[2000]">
                                            <SelectItem value="1hora">Una hora antes</SelectItem>
                                            <SelectItem value="hoy">Hoy</SelectItem>
                                            <SelectItem value="ayer">Ayer</SelectItem>
                                            <SelectItem value="anteayer">Anteayer</SelectItem>
                                            <SelectItem value="custom">Definición (personalizado)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {filterType === 'custom' && (
                                    <>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium text-muted-foreground">Rango de Fecha</Label>
                                            <DatePickerWithRange
                                                date={dateRange}
                                                setDate={setDateRange}
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1.5">
                                                <Label className="text-xs font-medium text-muted-foreground">Hora Inicio</Label>
                                                <div className="relative">
                                                    <Input
                                                        type="time"
                                                        value={startTime}
                                                        onChange={(e) => setStartTime(e.target.value)}
                                                        className="h-9 text-sm font-mono pl-8 bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                                                    />
                                                    <Clock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground opacity-70 pointer-events-none" />
                                                </div>
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-xs font-medium text-muted-foreground">Hora Fin</Label>
                                                <div className="relative">
                                                    <Input
                                                        type="time"
                                                        value={endTime}
                                                        onChange={(e) => setEndTime(e.target.value)}
                                                        className="h-9 text-sm font-mono pl-8 bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                                                    />
                                                    <Clock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground opacity-70 pointer-events-none" />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            <Button
                                className="w-full bg-primary hover:bg-primary/90 mt-2"
                                onClick={handleApply}
                                disabled={!selectedDevice || (filterType === 'custom' && (!dateRange?.from || !dateRange?.to)) || isLoading}
                            >
                                {isLoading ? (
                                    <>Calculando ruta...</>
                                ) : (
                                    <>Ver Historial</>
                                )}
                            </Button>
                        </div>
                    )}
                </CardContent>
            )}
        </Card>
    );
}
