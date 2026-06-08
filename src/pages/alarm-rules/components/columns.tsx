import { ColumnDef } from "@tanstack/react-table";
import { AlarmRule } from "@/types/alarm-rules";
import { Badge } from "@/components/ui/badge";

export const columns = (): ColumnDef<AlarmRule>[] => [
  {
    accessorKey: "name",
    header: "Regla",
  },
  {
    accessorKey: "speed_limit",
    header: "Límite Vel. (km/h)",
    cell: ({ row }) => {
      const speed = row.getValue("speed_limit");
      return speed ? `${speed} km/h` : "N/A";
    }
  },
  {
    accessorKey: "is_active",
    header: "Estado",
    cell: ({ row }) => {
      const active = row.getValue("is_active") as boolean;
      return <Badge variant={active ? "default" : "destructive"}>{active ? "Activo" : "Inactivo"}</Badge>;
    }
  },
];
