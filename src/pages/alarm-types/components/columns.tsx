import { ColumnDef } from "@tanstack/react-table";
import { AlarmType } from "@/types/alarm-types";
import { Badge } from "@/components/ui/badge";

export const columns = (): ColumnDef<AlarmType>[] => [
  {
    accessorKey: "code",
    header: "Código",
  },
  {
    accessorKey: "name",
    header: "Nombre",
  },
  {
    accessorKey: "severity",
    header: "Severidad",
    cell: ({ row }) => {
      const severity = row.getValue("severity") as string;
      const color = severity === "CRITICAL" ? "destructive" : severity === "WARNING" ? "default" : "secondary";
      return <Badge variant={color as any}>{severity}</Badge>;
    }
  },
  {
    accessorKey: "description",
    header: "Descripción",
  },
];
