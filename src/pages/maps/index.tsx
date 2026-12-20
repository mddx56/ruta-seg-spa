import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, Loader2 } from 'lucide-react';

import { AppHeader } from '@/components/app-header';
import { BaseMap, MapControls } from '@/components/map/base-map';
// import { LocationSearch } from '@/components/map/location-search';
import { Button } from '@/components/ui/button';
import { useRealtimeDevices } from '@/hooks/use-realtime-devices';
import { tabIncludes } from '@/lib/device-category';
import { useDeviceStore } from '@/stores/device-store';
import { useFleetFilterStore } from '@/stores/fleet-filter-store';
import { useRealtimeStore } from '@/stores/realtime-store';
import { cn } from '@/lib/utils';
import { DeviceMarker } from './components/device-marker';
import { EndUserOverlay } from './components/end-user-overlay';
import { FleetLayers } from './components/fleet-layers';
import { FleetPanel } from './components/fleet-panel';
import { GeofenceToggle } from './components/geofence-toggle';
import { LiveBadge } from './components/live-badge';
import { useEndUserView } from './lib/use-end-user-view';

export default function MapsPage() {
    const { selectedDevice } = useDeviceStore();
    const endUser = useEndUserView();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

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

    const vehicleName = selectedDevice?.vehicle_model || 'Vehículo';

    return (
        <div className="h-screen w-full flex flex-col relative">
            {!endUser && (
                <AppHeader
                    className="z-[2000] relative isolate bg-background border-b flex-shrink-0"
                    leading={
                        selectedDevice && (
                            <div className="hidden xl:flex flex-col ml-4 text-sm">
                                <span className="font-semibold leading-tight">
                                    {selectedDevice.placa ? `${selectedDevice.placa} - ${vehicleName}` : vehicleName}
                                    {selectedDevice.make && <span className="ml-1.5 text-xs font-normal text-muted-foreground">({selectedDevice.make})</span>}
                                </span>
                                <span className="text-xs text-muted-foreground leading-tight">
                                    {[selectedDevice.color, selectedDevice.year].filter(Boolean).join(' · ') || 'Sin datos adicionales'}
                                </span>
                            </div>
                        )
                    }
                    actions={
                        <>
                            {selectedImei && !selectedFullDevice && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                            <LiveBadge />
                            <Button variant="outline" size="sm" onClick={() => navigate('/history')}>
                                <Clock />
                                Historial
                            </Button>
                        </>
                    }
                />
            )}

            <div className="flex-1 w-full relative">
                <BaseMap center={[-63.18117, -17.78629]} zoom={13} pitch={45} className="h-full w-full">
                    <FleetLayers devices={visibleDevices} selectedImei={selectedImei} />
                    {selectedFullDevice && <DeviceMarker key={selectedFullDevice.imei} device={selectedFullDevice} />}
                    <FleetPanel
                        devices={all}
                        visibleDevices={visibleDevices}
                        selectedDevice={selectedFullDevice}
                        showDetail={!endUser}
                        className={cn(endUser && selectedFullDevice && 'top-28 h-[min(30rem,calc(100%-14rem))]')}
                    />
                    <GeofenceToggle focusId={endUser ? searchParams.get('geocerca') : null} />
                    {/* <LocationSearch /> */}
                    <MapControls />
                    {endUser && <EndUserOverlay devices={all} selectedDevice={selectedFullDevice} />}
                </BaseMap>
            </div>
        </div>
    );
}
