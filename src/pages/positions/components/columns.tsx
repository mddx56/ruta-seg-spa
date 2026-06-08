import { ColumnDef } from "@tanstack/react-table";
import { format, parseISO, addHours } from "date-fns";
import { es } from "date-fns/locale";
import { Battery, BatteryLow, Satellite, Navigation, Clock, Server, Zap, ZapOff } from "lucide-react";

export interface PositionEntry {
  latitude: number;
  longitude: number;
  server_time: string;
  device_time: string;
  speed: number;
  course: number;
  battery: number;
  ignition: boolean;
  satellites: number;
}

// BOT = UTC-4: convertimos el timestamp UTC a hora local de Bolivia
const BOT_OFFSET = -4;
function toLocalBOT(iso: string): Date {
  return addHours(parseISO(iso), BOT_OFFSET);
}
function fmtTime(iso: string) {
  try { return format(toLocalBOT(iso), 'HH:mm:ss', { locale: es }); }
  catch { return iso; }
}

function BatteryIcon({ pct }: { pct: number }) {
  if (pct < 20) return <BatteryLow className="h-3.5 w-3.5 text-red-500" />;
  return <Battery className="h-3.5 w-3.5 text-green-500" />;
}

function IgnBadge({ on }: { on: boolean }) {
  return on
    ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400"><Zap className="h-3 w-3" />ON</span>
    : <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/10 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground"><ZapOff className="h-3 w-3" />OFF</span>;
}

export const columns: ColumnDef<PositionEntry>[] = [
  {
    accessorKey: "index",
    header: "#",
    cell: ({ row }) => <span className="text-muted-foreground font-mono text-xs">{row.index + 1}</span>,
    enableColumnFilter: false,
  },
  {
    accessorKey: "device_time",
    header: () => <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Hora Disp.</span>,
    cell: ({ row }) => <span className="font-mono text-xs tabular-nums">{fmtTime(row.original.device_time)}</span>,
    filterFn: (row, _id, value) => fmtTime(row.original.device_time).includes(value),
  },
  {
    accessorKey: "server_time",
    header: () => <span className="flex items-center gap-1.5"><Server className="h-3.5 w-3.5" />Hora Serv.</span>,
    cell: ({ row }) => <span className="font-mono text-xs tabular-nums text-muted-foreground">{fmtTime(row.original.server_time)}</span>,
    filterFn: (row, _id, value) => fmtTime(row.original.server_time).includes(value),
  },
  {
    accessorKey: "speed",
    header: () => <span className="flex items-center gap-1.5"><Navigation className="h-3.5 w-3.5" />Velocidad</span>,
    cell: ({ row }) => {
      const speed = row.getValue("speed") as number;
      return (
        <span className={`font-semibold tabular-nums ${speed > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}>
          {speed} <span className="text-xs font-normal text-muted-foreground">km/h</span>
        </span>
      );
    },
    filterFn: "includesString",
  },
  {
    accessorKey: "battery",
    header: () => <span className="flex items-center gap-1.5"><Battery className="h-3.5 w-3.5" />Batería</span>,
    cell: ({ row }) => {
      const pct = row.getValue("battery") as number;
      return (
        <span className="flex items-center gap-1.5">
          <BatteryIcon pct={pct} />
          <span className={`font-semibold tabular-nums text-xs ${pct < 20 ? 'text-red-500' : pct < 50 ? 'text-amber-500' : 'text-green-600 dark:text-green-400'}`}>
            {pct}%
          </span>
        </span>
      );
    },
    filterFn: "includesString",
  },
  {
    accessorKey: "ignition",
    header: "Ignición",
    cell: ({ row }) => <IgnBadge on={row.getValue("ignition")} />,
    filterFn: "equals",
  },
  {
    accessorKey: "satellites",
    header: () => <span className="flex items-center gap-1.5"><Satellite className="h-3.5 w-3.5" />Satélites</span>,
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2 py-0.5 text-[11px] font-semibold text-violet-600 dark:text-violet-400">
        <Satellite className="h-3 w-3" />{row.getValue("satellites")}
      </span>
    ),
    filterFn: "includesString",
  },
  {
    accessorKey: "latitude",
    header: "Latitud",
    cell: ({ row }) => <span className="font-mono text-xs tabular-nums text-blue-600 dark:text-blue-400">{(row.getValue("latitude") as number).toFixed(6)}</span>,
    filterFn: "includesString",
  },
  {
    accessorKey: "longitude",
    header: "Longitud",
    cell: ({ row }) => <span className="font-mono text-xs tabular-nums text-blue-600 dark:text-blue-400">{(row.getValue("longitude") as number).toFixed(6)}</span>,
    filterFn: "includesString",
  },
];
