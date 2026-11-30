import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { LayoutHeader } from '@/components/custom/layout';
import ThemeSwitch from '@/components/theme-switch';
import { TopNav } from '@/components/top-nav';
import { UserNav } from '@/components/user-nav';
import topNav from '@/data/top-nav';
import { BaseMap, MapControls } from '@/components/map/base-map';
import { Button } from '@/components/ui/button';
import { DeviceMarker } from './components/device-marker';
import { useDeviceStore } from '@/stores/device-store';
import { Loader2, Clock } from 'lucide-react';
import { DeviceLiveStatusCard } from './components/device-status-card';

import { FleetLayers } from './components/fleet-layers';
import { FitAllButton } from './components/fit-all-button';
import { tabIncludes } from '@/lib/device-category';
import { useFleetFilterStore } from '@/stores/fleet-filter-store';
import { useRealtimeDevices } from '@/hooks/use-realtime-devices';
import { useRealtimeStore } from '@/stores/realtime-store';

export default function MapsPage() {
    const { selectedDevice } = useDeviceStore();
    const navigate = useNavigate();

    useRealtimeDevices();
    const all = useRealtimeStore((state) => state.all);
    const selectedImei = selectedDevice?.imei ?? null;

    const selectedFullDevice = useMemo(() => {
        if (!selectedImei) return null;
        return all.find((device) => device.imei === selectedImei) || null;
    }, [selectedImei, all]);

    const activeTab = useFleetFilterStore((state) => state.tab);
    const visibleDevices = useMemo(
        () => all.filter((device) => tabIncludes(activeTab, device.category)),
        [all, activeTab],
    );

    return (
        <div className="h-screen w-full flex flex-col relative">
            <LayoutHeader className="z-[2000] relative isolate bg-background border-b flex-shrink-0">
                <TopNav links={topNav} />

                {selectedDevice && (
                    <div className="hidden lg:flex ml-4 items-center space-x-3 text-sm">
                        <div className="flex flex-col">
                            <span className="font-semibold text-primary/90 flex items-center gap-1.5 leading-none mb-0.5">
                                {selectedDevice.placa ? `${selectedDevice.placa} - ${selectedDevice.vehicle_model || 'Vehículo'}` : (selectedDevice.vehicle_model || 'Vehículo')}
                                {selectedDevice.make && <span className="text-xs font-normal text-muted-foreground">({selectedDevice.make})</span>}
                            </span>
                            <span className="text-xs text-muted-foreground leading-none">
                                {[selectedDevice.color, selectedDevice.year].filter(Boolean).join(' · ') || 'Sin datos adicionales'}
                            </span>
                        </div>
                    </div>
                )}

                <div className="ml-auto flex items-center space-x-4">
                    <div className="flex items-center rounded-full border border-border bg-muted/50 p-0.5">
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/15 border border-green-500/30 cursor-default">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            <span className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider">En Vivo</span>
                        </div>
                        <Button variant="ghost" size="sm" className="rounded-full" onClick={() => navigate('/history')}>
                            <Clock />
                            Historial
                        </Button>
                    </div>

                    <div className="flex items-center justify-center w-6 h-6">
                        {selectedImei && !selectedFullDevice && (
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        )}
                    </div>

                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>

            <div className="flex-1 w-full relative">
                {selectedFullDevice && (
                    <DeviceLiveStatusCard device={selectedFullDevice} />
                )}

                <BaseMap center={[-63.18117, -17.78629]} zoom={13} pitch={45} className="h-full w-full">
                    <FleetLayers devices={visibleDevices} selectedImei={selectedImei} />
                    {selectedFullDevice && <DeviceMarker key={selectedFullDevice.imei} device={selectedFullDevice} />}
                    <FitAllButton devices={visibleDevices} />
                    <MapControls />
                </BaseMap>
            </div>
        </div>
    );
}
