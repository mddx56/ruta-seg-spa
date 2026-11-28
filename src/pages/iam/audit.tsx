import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { iamService } from "@/services/iam-service";
import type { IamMode } from "@/types/iam";
import { IamPage, Spinner } from "./components/iam-page";

const LIMIT = 25;
const ALL = "all";

const ENTITIES: Record<string, string> = {
  role: "Roles",
  role_permissions: "Permisos de rol",
  user_role: "Rol de usuario",
  tenant_modules: "Acceso de empresa",
  catalog: "Catálogo",
};

export default function AuditPage({ mode = "tenant" }: { mode?: IamMode }) {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState(ALL);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["iam", "audit", mode, page, entity, from, to],
    queryFn: () =>
      iamService.audit(mode, {
        page,
        limit: LIMIT,
        entity: entity === ALL ? undefined : entity,
        from: from || undefined,
        to: to || undefined,
      }),
  });

  const pages = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1;

  return (
    <IamPage title="Auditoría" description="Quién cambió qué y cuándo en roles, permisos y accesos.">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={entity}
          onValueChange={(value) => {
            setEntity(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos los cambios</SelectItem>
            {Object.entries(ENTITIES).map(([code, label]) => (
              <SelectItem key={code} value={code}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input type="date" className="w-[160px]" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} />
        <Input type="date" className="w-[160px]" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} />
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Quién</TableHead>
                <TableHead>Qué</TableHead>
                <TableHead>Detalle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    Sin movimientos.
                  </TableCell>
                </TableRow>
              )}
              {data?.items.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="whitespace-nowrap text-sm">{new Date(entry.created_at).toLocaleString()}</TableCell>
                  <TableCell className="text-sm">
                    {entry.actor_name}
                    {entry.acting_as_platform && <Badge variant="secondary" className="ml-2">Plataforma</Badge>}
                  </TableCell>
                  <TableCell className="text-sm">
                    <div>{entry.summary}</div>
                    <div className="text-xs text-muted-foreground">{ENTITIES[entry.entity] ?? entry.entity}</div>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setOpen(open === entry.id ? null : entry.id)}>
                      {open === entry.id ? "Ocultar" : "Ver"}
                    </Button>
                    {open === entry.id && (
                      <pre className="mt-2 max-h-60 max-w-[420px] overflow-auto rounded bg-muted p-2 text-xs">
                        {JSON.stringify(entry.change, null, 2)}
                      </pre>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
          Anterior
        </Button>
        <span className="text-sm text-muted-foreground">
          {page} / {pages}
        </span>
        <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage((current) => current + 1)}>
          Siguiente
        </Button>
      </div>
    </IamPage>
  );
}

export const PlatformAuditPage = () => <AuditPage mode="platform" />;
