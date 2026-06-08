import L from 'leaflet';
import { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, useMap } from 'react-leaflet';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';

import { LayoutHeader } from '@/components/custom/layout';
import ThemeSwitch from '@/components/theme-switch';
import { UserNav } from '@/components/user-nav';
import { TopNav } from '@/components/top-nav';
import topNav from '@/data/top-nav';
import api from '@/services/api';
import { deviceService, DeviceDto } from '@/services/device-service';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DatePicker } from '@/components/custom/date-picker';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DataTable } from './components/data-table';
import { columns, PositionEntry } from './components/columns';

import {
  Loader2,
  Search,
  MapPin,
  Battery,
  Satellite,
  Navigation,
  ChevronsUpDown,
  Check
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
interface ApiResponse {
  status: boolean;
  data: PositionEntry[];
}

// ─── Leaflet Icon Fix ─────────────────────────────────────────────────────────
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
const DefaultIcon = L.icon({ iconUrl, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const StartIcon = L.divIcon({
  html: `<div style="background:#22c55e;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 0 6px rgba(34,197,94,0.8);"></div>`,
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const EndIcon = L.divIcon({
  html: `<div style="background:#ef4444;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 0 6px rgba(239,68,68,0.8);"></div>`,
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

// ─── Map Fit Bounds ───────────────────────────────────────────────────────────
function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 1) {
      map.fitBounds(L.latLngBounds(positions), { padding: [40, 40] });
    } else if (positions.length === 1) {
      map.setView(positions[0], 15);
    }
  }, [positions, map]);
  return null;
}



// ─── Main Component ───────────────────────────────────────────────────────────
export default function PositionsPage() {
  const [imei, setImei] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  
  const [loading, setLoading] = useState(false);
  const [positions, setPositions] = useState<PositionEntry[] | null>(null);
  const [devices, setDevices] = useState<DeviceDto[]>([]);
  const [loadingDevices, setLoadingDevices] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Estados para el Buscador de Dispositivos (Combobox)
  const [openDevice, setOpenDevice] = useState(false);
  const [searchDevice, setSearchDevice] = useState("");

  // Cargar dispositivos al iniciar
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const data = await deviceService.getAllSimple();
        setDevices(data);
        if (data.length > 0) setImei(data[0].imei);
      } catch (err) {
        console.error("Error al cargar dispositivos", err);
        toast.error("No se pudieron cargar los dispositivos");
      } finally {
        setLoadingDevices(false);
      }
    };
    fetchDevices();
  }, []);

  // Filtro de dispositivos
  const filteredDevices = useMemo(() => {
    if (!searchDevice) return devices;
    const l = searchDevice.toLowerCase();
    return devices.filter(d => 
        d.imei.toLowerCase().includes(l) ||
        (d.placa && d.placa.toLowerCase().includes(l)) ||
        (d.make && d.make.toLowerCase().includes(l)) ||
        (d.model && d.model.toLowerCase().includes(l))
    );
  }, [devices, searchDevice]);

  // Close modal on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setModalOpen(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imei.trim()) { toast.error('Selecciona el dispositivo'); return; }
    if (!date) { toast.error('Selecciona una fecha'); return; }

    const dateStr = format(date, 'yyyy-MM-dd');

    setLoading(true);
    setPositions(null);

    try {
      const res = await api.get<ApiResponse>('positions/coordinates', {
        params: { imei: imei.trim(), date: dateStr }
      });

      const json = res.data;
      
      if (!json.status || !Array.isArray(json.data)) {
        throw new Error('Respuesta inesperada del servidor');
      }

      if (json.data.length === 0) {
        toast('Sin datos para la fecha seleccionada', { icon: '📭' });
        setPositions([]);
      } else {
        setPositions(json.data);
        toast.success(`${json.data.length} posiciones cargadas`);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Error al conectar con el servidor');
      setPositions(null);
    } finally {
      setLoading(false);
    }
  };

  const mapPositions: [number, number][] = (positions ?? []).map(p => [p.latitude, p.longitude]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Header ── */}
      <LayoutHeader className="z-[2000] relative isolate bg-background/95 backdrop-blur border-b flex-shrink-0">
        <TopNav links={topNav} />
        <div className="ml-auto flex items-center space-x-4">
          <ThemeSwitch />
          <UserNav />
        </div>
      </LayoutHeader>

      {/* ── Content ── */}
      <div className="flex-1 container max-w-7xl mx-auto px-4 py-6 space-y-6">

        {/* Page Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Posiciones GPS</h1>
            <p className="text-sm text-muted-foreground">Consulta el historial de coordenadas de un dispositivo por fecha</p>
          </div>
        </div>

        {/* ── Search Form ── */}
        <form
          onSubmit={handleSearch}
          className="rounded-2xl border border-border bg-card shadow-sm p-5 flex flex-col md:flex-row gap-4 items-end"
        >
          {/* IMEI Dropdown Combinado estilo Combobox */}
          <div className="flex-1 space-y-1.5 min-w-[200px]">
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Dispositivo (IMEI)</label>
            <Popover open={openDevice} onOpenChange={setOpenDevice} modal={true}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        disabled={loadingDevices || loading}
                        className={cn(
                            "w-full justify-between active:scale-100 font-normal",
                            "h-[42px] px-3",
                            !imei && "text-muted-foreground"
                        )}
                    >
                        <span className="truncate">
                            {imei && devices.length > 0
                                ? (() => {
                                    const d = devices.find(d => d.imei === imei);
                                    return d ? `${d.placa || d.imei} ${d.make ? `(${d.make})` : ''} - ${d.imei}` : "Dispositivo seleccionado";
                                  })()
                                : loadingDevices ? "Cargando dispositivos..." : "Seleccionar dispositivo"}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50 text-muted-foreground" />
                    </Button>
                </PopoverTrigger>

                <PopoverContent className="w-[--radix-popover-trigger-width] p-0 z-[50]" align="start">
                    <div className="p-2 border-b">
                        <Input
                            placeholder="Buscar dispositivo..."
                            className="h-9"
                            value={searchDevice}
                            onChange={(e) => setSearchDevice(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[250px] overflow-y-auto p-1">
                        {filteredDevices.length === 0 && (
                            <div className="py-4 text-center text-sm text-muted-foreground">
                                No se encontraron resultados.
                            </div>
                        )}
                        {filteredDevices.map((d: DeviceDto) => (
                            <div
                                key={d.imei}
                                onClick={() => {
                                    setImei(d.imei);
                                    setOpenDevice(false);
                                }}
                                className={cn(
                                    "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground transition-colors",
                                    d.imei === imei && "bg-accent text-accent-foreground font-medium"
                                )}
                            >
                                <Check
                                    className={cn(
                                        "mr-2 h-4 w-4 text-primary",
                                        d.imei === imei ? "opacity-100" : "opacity-0"
                                    )}
                                />
                                <div className="flex flex-col text-left">
                                    <span>{d.placa || d.imei} {d.make ? `(${d.make})` : ''}</span>
                                    <span className="text-xs text-muted-foreground">{d.imei}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </PopoverContent>
            </Popover>
          </div>

          {/* Date */}
          <div className="flex-1 space-y-1.5 md:max-w-xs">
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Fecha</label>
            <div className="h-[42px]">
              <DatePicker 
                date={date}
                setDate={setDate}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            id="pos-search-btn"
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {loading
              ? <Loader2 className="h-4 w-4 animate-spin" />
              : <Search className="h-4 w-4" />
            }
            Buscar
          </button>
        </form>

        {/* ── Loading spinner ── */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <span className="absolute inline-flex h-full w-full rounded-full bg-primary/20 animate-ping" />
              <Loader2 className="h-8 w-8 animate-spin text-primary relative z-10" />
            </div>
            <p className="text-sm text-muted-foreground">Obteniendo posiciones...</p>
          </div>
        )}

        {/* ── No data ── */}
        {!loading && positions !== null && positions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-3 rounded-2xl border border-dashed border-border bg-muted/30">
            <MapPin className="h-12 w-12 text-muted-foreground/40" />
            <p className="text-base font-semibold text-muted-foreground">Sin posiciones para esta fecha</p>
            <p className="text-sm text-muted-foreground/70">Prueba con otro IMEI o fecha diferente</p>
          </div>
        )}

        {/* ── Results ── */}
        {!loading && positions && positions.length > 0 && (
          <div className="space-y-4">
            {/* Stats + Map button row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <StatChip icon={<MapPin className="h-3.5 w-3.5" />} label="Registros" value={positions.length.toString()} color="blue" />
                <StatChip icon={<Navigation className="h-3.5 w-3.5" />} label="Vel. máx" value={`${Math.max(...positions.map(p => p.speed))} km/h`} color="amber" />
                <StatChip icon={<Battery className="h-3.5 w-3.5" />} label="Batería prom." value={`${Math.round(positions.reduce((s, p) => s + p.battery, 0) / positions.length)}%`} color="green" />
                <StatChip icon={<Satellite className="h-3.5 w-3.5" />} label="Satélites prom." value={`${Math.round(positions.reduce((s, p) => s + p.satellites, 0) / positions.length)}`} color="purple" />
              </div>
              <button
                id="pos-map-btn"
                onClick={() => setModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors shadow-md shadow-emerald-500/20"
              >
                <MapPin className="h-4 w-4" />
                Ver en mapa
              </button>
            </div>

            {/* Table */}
            <div className="mt-6">
              <DataTable columns={columns} data={positions} />
            </div>
          </div>
        )}
      </div>

      {/* ── Map Modal ── */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-5xl p-0 overflow-hidden bg-card border-border shadow-2xl h-[min(80vh,620px)] flex flex-col gap-0">
          
          <DialogHeader className="px-5 py-3 bg-card/95 backdrop-blur border-b border-border flex flex-row items-center justify-between space-y-0 z-[1000] drop-shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <div className="text-left">
                <DialogTitle className="text-sm font-bold leading-none">Ruta completa</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-1">
                  {positions && positions.length} puntos · IMEI {imei}
                </DialogDescription>
              </div>
            </div>
            {/* Leyenda y Custom Close en Header */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground pr-6">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full bg-green-500 shadow shadow-green-500/50 ring-2 ring-white/20" />
                Inicio
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full bg-red-500 shadow shadow-red-500/50 ring-2 ring-white/20" />
                Fin
              </span>
            </div>
          </DialogHeader>

          {/* Map */}
          <div className="flex-1 relative bg-muted/20">
            {positions && positions.length > 0 && (
              <MapContainer
                center={mapPositions[0] ?? [-17.7833, -63.1821]}
                zoom={13}
                style={{ height: '100%', width: '100%', zIndex: 0 }}
                zoomControl={false}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Full polyline */}
                <Polyline
                  positions={mapPositions}
                  color="#3b82f6"
                  weight={4}
                  opacity={0.85}
                />

                {/* Start marker */}
                <Marker position={mapPositions[0]} icon={StartIcon} />

                {/* End marker */}
                <Marker position={mapPositions[mapPositions.length - 1]} icon={EndIcon} />

                <FitBounds positions={mapPositions} />
              </MapContainer>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Stat Chip helper ─────────────────────────────────────────────────────────
function StatChip({ icon, label, value, color }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: 'blue' | 'amber' | 'green' | 'purple';
}) {
  const colors = {
    blue:   'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    amber:  'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    green:  'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    purple: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
  };
  return (
    <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${colors[color]}`}>
      {icon}
      <div>
        <p className="text-[10px] uppercase tracking-wider opacity-70 leading-none">{label}</p>
        <p className="text-sm font-bold leading-tight">{value}</p>
      </div>
    </div>
  );
}
