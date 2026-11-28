import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Pencil, Plus, ShieldCheck, Star, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { iamService } from "@/services/iam-service";
import type { IamMode, RoleSummary } from "@/types/iam";
import { IamPage, Spinner } from "./components/iam-page";
import { iamErrorMessage } from "./components/iam-labels";
import { DeleteRoleDialog, RoleFormDialog, RoleFormValues } from "./components/role-dialogs";

type FormState = { title: string; initial?: { name: string; description: string; baseId?: string }; copyOf?: RoleSummary } | null;

export default function RolesPage({ mode = "tenant" }: { mode?: IamMode }) {
  const platform = mode === "platform";
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<FormState>(null);
  const [toDelete, setToDelete] = useState<RoleSummary | null>(null);

  const rolesKey = ["iam", "roles", mode];
  const { data: roles = [], isLoading } = useQuery({ queryKey: rolesKey, queryFn: () => iamService.listRoles(mode) });
  const { data: templates = [] } = useQuery({
    queryKey: ["iam", "templates"],
    queryFn: iamService.listTemplates,
    enabled: !platform,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["iam", "roles"] });
  const onError = (error: Error) => toast.error(iamErrorMessage(error));

  const saveMutation = useMutation({
    mutationFn: async (values: RoleFormValues) => {
      const payload = { name: values.name, description: values.description };
      const baseId = form?.copyOf?.id ?? values.baseId;
      if (baseId && !platform) {
        const result = await iamService.copyRole(baseId, payload);
        return { id: result.role.id, skipped: result.skipped };
      }
      const created = await iamService.createRole(mode, payload);
      return { id: created.id, skipped: [] as string[] };
    },
    onSuccess: ({ id, skipped }) => {
      refresh();
      setForm(null);
      if (skipped.length) toast(`Se omitieron ${skipped.length} permiso(s) que no puedes conceder.`);
      else toast.success("Rol creado.");
      navigate(platform ? `/platform/templates/${id}` : `/iam/roles/${id}`);
    },
    onError,
  });

  const statusMutation = useMutation({
    mutationFn: (role: RoleSummary) => iamService.updateRole(mode, role.id, { status: !role.status }),
    onSuccess: refresh,
    onError,
  });

  const defaultMutation = useMutation({
    mutationFn: (role: RoleSummary) => iamService.setDefault(role.id),
    onSuccess: () => {
      refresh();
      toast.success("Rol por defecto actualizado.");
    },
    onError,
  });

  const deleteMutation = useMutation({
    mutationFn: ({ role, reassignTo }: { role: RoleSummary; reassignTo?: string }) =>
      iamService.deleteRole(mode, role.id, reassignTo),
    onSuccess: () => {
      refresh();
      setToDelete(null);
      toast.success("Rol eliminado.");
    },
    onError,
  });

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? roles.filter((role) => `${role.name} ${role.code}`.toLowerCase().includes(needle)) : roles;
  }, [roles, query]);

  const bases = useMemo(() => [...roles.filter((role) => role.status), ...templates], [roles, templates]);
  const editPath = (role: RoleSummary) => (platform ? `/platform/templates/${role.id}` : `/iam/roles/${role.id}`);

  return (
    <IamPage
      title={platform ? "Plantillas de rol" : "Roles"}
      description={
        platform
          ? "Modelos que las empresas pueden copiar. Las plantillas no se asignan a usuarios."
          : "Define qué puede hacer cada rol. Un usuario tiene un solo rol."
      }
      actions={
        <Button onClick={() => setForm({ title: platform ? "Nueva plantilla" : "Nuevo rol" })}>
          <Plus className="mr-2 h-4 w-4" /> Nuevo
        </Button>
      }
    >
      <Input
        placeholder="Buscar por nombre o código"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="max-w-sm"
      />

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rol</TableHead>
                <TableHead>{platform ? "Copias" : "Usuarios"}</TableHead>
                <TableHead>Permisos</TableHead>
                <TableHead>Activo</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    Sin roles.
                  </TableCell>
                </TableRow>
              )}
              {visible.map((role) => (
                <TableRow key={role.id}>
                  <TableCell>
                    <div className="flex items-center gap-2 font-medium">
                      {role.name}
                      {role.is_default && <Badge>Por defecto</Badge>}
                    </div>
                    <div className="text-xs text-muted-foreground">{role.description || role.code}</div>
                  </TableCell>
                  <TableCell>{platform ? role.copies : role.users}</TableCell>
                  <TableCell>{role.permissions}</TableCell>
                  <TableCell>
                    <Switch
                      checked={role.status}
                      disabled={statusMutation.isPending || role.is_default}
                      onCheckedChange={() => statusMutation.mutate(role)}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" title="Permisos" onClick={() => navigate(editPath(role))}>
                        <ShieldCheck className="h-4 w-4" />
                      </Button>
                      {!platform && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Duplicar"
                            onClick={() =>
                              setForm({ title: `Duplicar «${role.name}»`, initial: { name: `${role.name} (copia)`, description: role.description ?? "" }, copyOf: role })
                            }
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Usar por defecto"
                            disabled={role.is_default || !role.status}
                            onClick={() => defaultMutation.mutate(role)}
                          >
                            <Star className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" title="Renombrar" onClick={() => navigate(editPath(role))}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Eliminar"
                        disabled={role.is_default}
                        onClick={() => setToDelete(role)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <RoleFormDialog
        open={form !== null}
        loading={saveMutation.isPending}
        allowBase={!platform && !form?.copyOf}
        bases={bases}
        initial={form?.initial}
        title={form?.title ?? ""}
        onClose={() => setForm(null)}
        onSubmit={(values) => saveMutation.mutate(values)}
      />
      <DeleteRoleDialog
        role={toDelete}
        others={roles}
        loading={deleteMutation.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={(reassignTo) => toDelete && deleteMutation.mutate({ role: toDelete, reassignTo })}
      />
    </IamPage>
  );
}

export const PlatformTemplatesPage = () => <RolesPage mode="platform" />;
