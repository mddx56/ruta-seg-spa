import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { toast } from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { iamErrorCode, iamService } from "@/services/iam-service";
import type { IamMode, PermissionsDiff } from "@/types/iam";
import { ChangeSummaryDialog } from "./components/change-summary-dialog";
import { IamPage, Spinner } from "./components/iam-page";
import { CLIENT_LABELS, iamErrorMessage } from "./components/iam-labels";
import { Grants, PermissionTree } from "./components/permission-tree";

export default function RoleEditorPage({ mode = "tenant" }: { mode?: IamMode }) {
  const { id = "" } = useParams();
  const platform = mode === "platform";
  const queryClient = useQueryClient();
  const [client, setClient] = useState("web");
  const [grants, setGrants] = useState<Grants>({});
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [diff, setDiff] = useState<PermissionsDiff | null>(null);

  const roleKey = ["iam", "role", mode, id];
  const { data: role, isLoading } = useQuery({ queryKey: roleKey, queryFn: () => iamService.getRole(mode, id) });
  const { data: catalog } = useQuery({
    queryKey: ["iam", "catalog", mode, client],
    queryFn: () => iamService.catalog(mode, client),
  });
  const { data: users = [] } = useQuery({
    queryKey: ["iam", "role-users", id],
    queryFn: () => iamService.roleUsers(id),
    enabled: !platform && Boolean(role),
  });

  const original = useMemo<Grants>(
    () => Object.fromEntries((role?.grants ?? []).map((grant) => [grant.permission, grant.scope])),
    [role],
  );

  useEffect(() => {
    if (!role) return;
    setGrants(original);
    setName(role.name);
    setDescription(role.description ?? "");
  }, [role, original]);

  const dirty = useMemo(() => {
    const keys = new Set([...Object.keys(original), ...Object.keys(grants)]);
    return [...keys].some((key) => original[key] !== grants[key]);
  }, [original, grants]);

  const grantList = () => Object.entries(grants).map(([permission, scope]) => ({ permission, scope }));
  const reload = () => queryClient.invalidateQueries({ queryKey: ["iam"] });

  const onError = (error: Error) => {
    toast.error(iamErrorMessage(error));
    if (iamErrorCode(error) === "role_modified") {
      setDiff(null);
      reload();
    }
  };

  const previewMutation = useMutation({
    mutationFn: () => iamService.previewPermissions(mode, id, grantList(), role!.version),
    onSuccess: setDiff,
    onError,
  });

  const saveMutation = useMutation({
    mutationFn: () => iamService.replacePermissions(mode, id, grantList(), role!.version),
    onSuccess: () => {
      setDiff(null);
      reload();
      toast.success("Permisos actualizados.");
    },
    onError,
  });

  const detailsMutation = useMutation({
    mutationFn: () => iamService.updateRole(mode, id, { name: name.trim(), description: description.trim() }),
    onSuccess: () => {
      reload();
      toast.success("Rol actualizado.");
    },
    onError,
  });

  const backTo = platform ? "/platform/templates" : "/iam/roles";
  const detailsDirty = role && (name.trim() !== role.name || description.trim() !== (role.description ?? ""));
  const clients = catalog?.clients.filter((item) => item.status) ?? [{ code: "web", label: "Web", status: true, enabled: true }];

  return (
    <IamPage
      title={role?.name ?? "Rol"}
      description={platform ? "Plantilla de plataforma" : "Permisos del rol"}
      actions={
        <>
          <Button variant="outline" asChild>
            <Link to={backTo}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Volver
            </Link>
          </Button>
          <Button variant="outline" disabled={!dirty} onClick={() => setGrants(original)}>
            <RotateCcw className="mr-2 h-4 w-4" /> Descartar
          </Button>
          <Button disabled={!dirty || previewMutation.isPending} onClick={() => previewMutation.mutate()}>
            Revisar y guardar
          </Button>
        </>
      }
    >
      {isLoading || !role ? (
        <Spinner />
      ) : (
        <Tabs defaultValue="permissions">
          <TabsList>
            <TabsTrigger value="permissions">Permisos</TabsTrigger>
            <TabsTrigger value="details">Datos</TabsTrigger>
            {!platform && <TabsTrigger value="users">Usuarios ({users.length})</TabsTrigger>}
          </TabsList>

          <TabsContent value="permissions" className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {clients.map((item) => (
                <Button
                  key={item.code}
                  size="sm"
                  variant={client === item.code ? "default" : "outline"}
                  onClick={() => setClient(item.code)}
                >
                  {CLIENT_LABELS[item.code] ?? item.label}
                </Button>
              ))}
              {dirty && <Badge variant="outline">Cambios sin guardar</Badge>}
            </div>
            <PermissionTree modules={catalog?.modules ?? []} grants={grants} onChange={setGrants} />
          </TabsContent>

          <TabsContent value="details" className="max-w-lg space-y-3">
            <Input value={name} maxLength={100} onChange={(event) => setName(event.target.value)} />
            <Textarea value={description} maxLength={500} onChange={(event) => setDescription(event.target.value)} />
            <Button disabled={!detailsDirty || name.trim().length < 2 || detailsMutation.isPending} onClick={() => detailsMutation.mutate()}>
              Guardar datos
            </Button>
          </TabsContent>

          {!platform && (
            <TabsContent value="users">
              <ul className="divide-y rounded-md border">
                {users.length === 0 && <li className="p-4 text-sm text-muted-foreground">Ningún usuario tiene este rol.</li>}
                {users.map((user) => (
                  <li key={user.id} className="p-3 text-sm">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.email}</div>
                  </li>
                ))}
              </ul>
            </TabsContent>
          )}
        </Tabs>
      )}

      <ChangeSummaryDialog
        diff={diff}
        loading={saveMutation.isPending}
        onCancel={() => setDiff(null)}
        onConfirm={() => saveMutation.mutate()}
      />
    </IamPage>
  );
}

export const PlatformTemplateEditorPage = () => <RoleEditorPage mode="platform" />;
