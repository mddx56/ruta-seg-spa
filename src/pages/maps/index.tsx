import { useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, Loader2 } from 'lucide-react';

import { AppHeader } from '@/components/app-header';
import { BaseMap, MapControls } from '@/components/map/base-map';
// import { LocationSearch } from '@/components/map/location-search';
import { Button } from '@/components/ui/button';
import { useRealtimeDevices } from '@/hooks/use-realtime-devices';
import { restoredSelection, useDeviceStore } from '@/stores/device-store';
import { useFleetFilterStore } from '@/stores/fleet-filter-store';
import { useRealtimeStore } from '@/stores/realtime-store';
import { useGeofenceView } from '@/stores/geofence-view-store';
import { DeviceMarker } from './components/device-marker';
import { usePendingAlerts } from '@/hooks/use-pending-alerts';
import { useVisibleAlerts } from '@/hooks/use-visible-alerts';
import { alertedImeis } from '@/lib/alert-filters';
import { EndUserOverlay } from './components/end-user-overlay';
import { FleetLayers } from './components/fleet-layers';
import { FleetPanel } from './components/fleet-panel';
import { GeofenceToggle } from './components/geofence-toggle';
import { LiveBadge } from './components/live-badge';
import { useEndUserView } from './lib/use-end-user-view';
import { useFleetVehicleTypes } from './lib/use-fleet-vehicle-types';
import { filterFleet } from './lib/fleet-list';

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

    const { tab, query, alertedOnly, checked, onlyChecked } = useFleetFilterStore();
    const vehicleTypes = useFleetVehicleTypes(endUser);
    const matchesType = vehicleTypes.matches;
    const { data: pending } = usePendingAlerts();
    const visibleAlerts = useVisibleAlerts(pending);
    // El administrador ve toda la flota: sus preferencias de aviso no le ocultan alertas.
    const alerted = useMemo(() => alertedImeis(endUser ? visibleAlerts : (pending ?? [])), [endUser, visibleAlerts, pending]);
    const visibleDevices = useMemo(() => {
        const filtered = filterFleet(all, {
            tab,
            query: endUser ? '' : query,
            alerted: alertedOnly ? alerted : null,
            only: !endUser && onlyChecked ? checked : null,
        });
        return endUser ? filtered.filter(matchesType) : filtered;
    }, [all, tab, query, alertedOnly, alerted, onlyChecked, checked, endUser, matchesType]);

    // Una selección guardada de otra visita no debe tapar la flota al entrar.
    useEffect(() => {
        const { selectedDevice: current, setSelectedDevice } = useDeviceStore.getState();
        if (!endUser && current && current === restoredSelection) setSelectedDevice(null);
    }, [endUser]);

    const requestGeofenceFocus = useGeofenceView((state) => state.requestFocus);
    const geofenceParam = searchParams.get('geocerca');
    useEffect(() => {
        if (endUser && geofenceParam) requestGeofenceFocus(geofenceParam);
    }, [endUser, geofenceParam, requestGeofenceFocus]);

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
                    {!endUser && (
                        <FleetPanel devices={all} visibleDevices={visibleDevices} selectedDevice={selectedFullDevice} alerted={alerted} />
                    )}
                    <GeofenceToggle showSelector={!endUser} />
                    {/* <LocationSearch /> */}
                    <MapControls />
                    {endUser && <EndUserOverlay devices={all} selectedDevice={selectedFullDevice} />}
                </BaseMap>
            </div>
        </div>
    );
}
