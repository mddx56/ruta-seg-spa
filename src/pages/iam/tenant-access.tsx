import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { toast } from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { iamService } from "@/services/iam-service";
import { getTenants } from "@/services/tenant-service";
import type { TenantAccess } from "@/types/iam";
import { IamPage, Spinner } from "./components/iam-page";
import { CLIENT_LABELS, iamErrorMessage } from "./components/iam-labels";

type Flags = { clients: Record<string, boolean>; modules: Record<string, boolean>; interfaces: Record<string, boolean> };

const toFlags = (access: TenantAccess): Flags => ({
  clients: Object.fromEntries(access.clients.map((item) => [item.code, item.enabled])),
  modules: Object.fromEntries(access.modules.map((item) => [item.code, item.enabled])),
  interfaces: Object.fromEntries(access.interfaces.map((item) => [item.code, item.enabled])),
});

export default function TenantAccessPage() {
  const queryClient = useQueryClient();
  const [tenantId, setTenantId] = useState("");
  const [copyFrom, setCopyFrom] = useState("");
  const [flags, setFlags] = useState<Flags | null>(null);

  const { data: tenants = [] } = useQuery({ queryKey: ["tenants"], queryFn: getTenants });
  const { data: access, isLoading } = useQuery({
    queryKey: ["iam", "access", tenantId],
    queryFn: () => iamService.getTenantAccess(tenantId),
    enabled: Boolean(tenantId),
  });

  useEffect(() => {
    if (access) setFlags(toFlags(access));
  }, [access]);

  const onSaved = (result: { impact: { disabled_interfaces: number; affected_roles: number } }) => {
    queryClient.invalidateQueries({ queryKey: ["iam"] });
    const { disabled_interfaces: interfaces, affected_roles: roles } = result.impact;
    toast.success(interfaces ? `Acceso actualizado: ${interfaces} pantallas apagadas, ${roles} roles afectados.` : "Acceso actualizado.");
  };
  const onError = (error: Error) => toast.error(iamErrorMessage(error));

  const saveMutation = useMutation({
    mutationFn: () => iamService.updateTenantAccess(tenantId, flags!),
    onSuccess: onSaved,
    onError,
  });
  const copyMutation = useMutation({
    mutationFn: () => iamService.copyTenantAccess(tenantId, copyFrom),
    onSuccess: onSaved,
    onError,
  });

  const set = (group: keyof Flags, code: string, enabled: boolean) =>
    setFlags((current) => (current ? { ...current, [group]: { ...current[group], [code]: enabled } } : current));

  const dirty = Boolean(access && flags && JSON.stringify(toFlags(access)) !== JSON.stringify(flags));

  return (
    <IamPage
      title="Acceso por empresa"
      description="Qué clientes, módulos y pantallas tiene habilitados cada empresa. Lo que no se apaga queda habilitado."
      actions={
        <Button disabled={!dirty || saveMutation.isPending} onClick={() => saveMutation.mutate()}>
          Guardar
        </Button>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Select value={tenantId} onValueChange={setTenantId}>
          <SelectTrigger className="w-[260px]">
            <SelectValue placeholder="Elige una empresa" />
          </SelectTrigger>
          <SelectContent>
            {tenants.map((tenant) => (
              <SelectItem key={tenant.id} value={tenant.id}>
                {tenant.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {tenantId && (
          <>
            <Select value={copyFrom} onValueChange={setCopyFrom}>
              <SelectTrigger className="w-[260px]">
                <SelectValue placeholder="Copiar acceso de…" />
              </SelectTrigger>
              <SelectContent>
                {tenants
                  .filter((tenant) => tenant.id !== tenantId)
                  .map((tenant) => (
                    <SelectItem key={tenant.id} value={tenant.id}>
                      {tenant.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button variant="outline" disabled={!copyFrom || copyMutation.isPending} onClick={() => copyMutation.mutate()}>
              <Copy className="mr-2 h-4 w-4" /> Copiar
            </Button>
          </>
        )}
      </div>

      {tenantId && isLoading && <Spinner />}
      {access && flags && (
        <div className="space-y-4">
          <section className="space-y-2">
            <h3 className="font-medium">Clientes</h3>
            <div className="flex flex-wrap gap-4">
              {access.clients.map((client) => (
                <label key={client.code} className="flex items-center gap-2 text-sm">
                  <Switch checked={flags.clients[client.code]} onCheckedChange={(value) => set("clients", client.code, value)} />
                  {CLIENT_LABELS[client.code] ?? client.label}
                </label>
              ))}
            </div>
          </section>

          {access.modules.map((module) => {
            const interfaces = access.interfaces.filter((iface) => iface.module === module.code);
            const moduleOn = flags.modules[module.code];
            return (
              <section key={module.code} className="rounded-md border">
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="font-medium">{module.label}</span>
                  <Switch checked={moduleOn} onCheckedChange={(value) => set("modules", module.code, value)} />
                </div>
                {interfaces.length > 0 && (
                  <ul className="divide-y border-t">
                    {interfaces.map((iface) => (
                      <li key={iface.code} className="flex items-center justify-between px-4 py-2 pl-8 text-sm">
                        <span className={moduleOn ? "" : "text-muted-foreground"}>
                          {iface.label}
                          <span className="ml-2 text-xs text-muted-foreground">{CLIENT_LABELS[iface.client] ?? iface.client}</span>
                        </span>
                        <Switch
                          checked={flags.interfaces[iface.code]}
                          disabled={!moduleOn}
                          onCheckedChange={(value) => set("interfaces", iface.code, value)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </IamPage>
  );
}
