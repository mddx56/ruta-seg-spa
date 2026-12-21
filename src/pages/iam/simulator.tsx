import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { iamService } from "@/services/iam-service";
import { CLIENT_LABELS, REASON_LABELS } from "./components/iam-labels";
import { IamPage, Spinner } from "./components/iam-page";

const CLIENTS = Object.keys(CLIENT_LABELS);

export default function SimulatorPage() {
  const [roleId, setRoleId] = useState("");
  const [client, setClient] = useState(CLIENTS[0]);

  const { data: roles } = useQuery({ queryKey: ["iam", "roles", "tenant"], queryFn: () => iamService.listRoles("tenant") });
  const { data: result, isFetching } = useQuery({
    queryKey: ["iam", "simulate", roleId, client],
    queryFn: () => iamService.simulate({ role_id: roleId, client }),
    enabled: roleId !== "",
  });

  return (
    <IamPage title="Simulador de permisos" description="Qué puede y qué no puede hacer un rol en cada cliente, y por qué.">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={roleId} onValueChange={setRoleId}>
          <SelectTrigger className="w-[260px]">
            <SelectValue placeholder="Elige un rol" />
          </SelectTrigger>
          <SelectContent>
            {roles?.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={client} onValueChange={setClient}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CLIENTS.map((code) => (
              <SelectItem key={code} value={code}>
                {CLIENT_LABELS[code]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isFetching && <Spinner />}

      {result && !isFetching && (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Permiso</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Motivo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.permissions.map((item) => (
                <TableRow key={item.permission}>
                  <TableCell className="text-sm">
                    <div>{item.label}</div>
                    <div className="text-xs text-muted-foreground">{item.permission}</div>
                  </TableCell>
                  <TableCell>
                    {item.granted ? (
                      <Badge>Permitido{item.scope ? ` · ${item.scope}` : ""}</Badge>
                    ) : (
                      <Badge variant="secondary">Denegado</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.reason ? REASON_LABELS[item.reason] ?? item.reason : ""}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </IamPage>
  );
}
