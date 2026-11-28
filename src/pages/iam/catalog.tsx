import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Pencil, Plus, RefreshCw, X } from "lucide-react";
import { toast } from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { iamService } from "@/services/iam-service";
import type { CatalogInterface, CatalogModule } from "@/types/iam";
import { IamPage, Spinner } from "./components/iam-page";
import { CLIENT_LABELS, iamErrorMessage } from "./components/iam-labels";
import { ActionDialog, InterfaceDialog, ModuleDialog } from "./components/catalog-dialogs";

type Editing =
  | { kind: "module"; item: CatalogModule }
  | { kind: "interface"; item: CatalogInterface }
  | null;

function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function CatalogPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Editing>(null);
  const [moduleOpen, setModuleOpen] = useState(false);
  const [interfaceFor, setInterfaceFor] = useState<CatalogModule | null>(null);
  const [actionFor, setActionFor] = useState<CatalogInterface | null>(null);
  const { data: catalog, isLoading } = useQuery({
    queryKey: ["iam", "catalog", "platform", "all"],
    queryFn: () => iamService.catalog("platform"),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["iam", "catalog"] });
  const onError = (error: Error) => toast.error(iamErrorMessage(error));

  const createModuleMutation = useMutation({
    mutationFn: iamService.createModule,
    onSuccess: () => {
      refresh();
      setModuleOpen(false);
      toast.success("Módulo creado.");
    },
    onError,
  });

  const createInterfaceMutation = useMutation({
    mutationFn: iamService.createInterface,
    onSuccess: () => {
      refresh();
      setInterfaceFor(null);
      toast.success("Pantalla creada.");
    },
    onError,
  });

  const addActionMutation = useMutation({
    mutationFn: (values: { action: string; label: string }) => iamService.addAction(actionFor!.code, values),
    onSuccess: () => {
      refresh();
      setActionFor(null);
      toast.success("Acción agregada.");
    },
    onError,
  });

  const removeActionMutation = useMutation({
    mutationFn: ({ iface, action }: { iface: string; action: string }) => iamService.removeAction(iface, action),
    onSuccess: refresh,
    onError,
  });

  const syncMutation = useMutation({
    mutationFn: iamService.syncCatalog,
    onSuccess: (result) => {
      refresh();
      toast.success(`Sincronizado: ${result.created_interfaces} pantallas y ${result.created_permissions} permisos nuevos.`);
    },
    onError,
  });

  const orderMutation = useMutation({
    mutationFn: iamService.reorderCatalog,
    onSuccess: refresh,
    onError,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ kind, code, status }: { kind: "module" | "interface"; code: string; status: boolean }) =>
      kind === "module" ? iamService.updateModule(code, { status }) : iamService.updateInterface(code, { status }),
    onSuccess: refresh,
    onError,
  });

  const modules = catalog?.modules ?? [];

  const reorderModules = (index: number, delta: number) =>
    orderMutation.mutate({ modules: move(modules, index, delta).map((module) => module.code), interfaces: {} });

  const reorderInterfaces = (module: CatalogModule, index: number, delta: number) =>
    orderMutation.mutate({
      modules: [],
      interfaces: { [module.code]: move(module.interfaces, index, delta).map((iface) => iface.code) },
    });

  return (
    <IamPage
      title="Catálogo"
      description="Crea y administra los módulos, pantallas y acciones. Cada acción es un permiso que se puede dar a los roles."
      actions={
        <>
          <Button variant="outline" onClick={() => syncMutation.mutate()} disabled={syncMutation.isPending}>
            <RefreshCw className="mr-2 h-4 w-4" /> Sincronizar
          </Button>
          <Button onClick={() => setModuleOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Nuevo módulo
          </Button>
        </>
      }
    >
      {isLoading ? (
        <Spinner />
      ) : (
        <div className="space-y-3">
          {modules.map((module, moduleIndex) => (
            <section key={module.code} className="rounded-md border">
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{module.label}</span>
                  <span className="text-xs text-muted-foreground">{module.code}</span>
                  {module.kind === "platform" && <Badge variant="secondary">Plataforma</Badge>}
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" disabled={moduleIndex === 0} onClick={() => reorderModules(moduleIndex, -1)}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" disabled={moduleIndex === modules.length - 1} onClick={() => reorderModules(moduleIndex, 1)}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" title="Nueva pantalla" onClick={() => setInterfaceFor(module)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditing({ kind: "module", item: module })}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Switch
                    checked={module.status}
                    onCheckedChange={(status) => toggleMutation.mutate({ kind: "module", code: module.code, status })}
                  />
                </div>
              </div>
              <ul className="divide-y border-t">
                {module.interfaces.map((iface, index) => (
                  <li key={iface.code} className="space-y-2 px-4 py-2 pl-8 text-sm">
                    <div className="flex items-center justify-between gap-2">
                    <div>
                      {iface.label}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {CLIENT_LABELS[iface.client] ?? iface.client} · {iface.link}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" disabled={index === 0} onClick={() => reorderInterfaces(module, index, -1)}>
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" disabled={index === module.interfaces.length - 1} onClick={() => reorderInterfaces(module, index, 1)}>
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setEditing({ kind: "interface", item: iface })}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Switch
                        checked={iface.status}
                        onCheckedChange={(status) => toggleMutation.mutate({ kind: "interface", code: iface.code, status })}
                      />
                    </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {iface.actions
                        .filter((action) => !action.deprecated)
                        .map((action) => (
                          <span key={action.permission} className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs">
                            {action.label.split(" · ")[0]}
                            <button
                              type="button"
                              title="Quitar acción"
                              className="text-muted-foreground hover:text-destructive"
                              onClick={() => removeActionMutation.mutate({ iface: iface.code, action: action.action })}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      <Button variant="outline" size="sm" className="h-6 rounded-full px-2 text-xs" onClick={() => setActionFor(iface)}>
                        <Plus className="mr-1 h-3 w-3" /> Acción
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <ModuleDialog
        open={moduleOpen}
        loading={createModuleMutation.isPending}
        onClose={() => setModuleOpen(false)}
        onSubmit={(values) => createModuleMutation.mutate(values)}
      />
      <InterfaceDialog
        moduleLabel={interfaceFor?.label ?? null}
        clients={catalog?.clients ?? []}
        loading={createInterfaceMutation.isPending}
        onClose={() => setInterfaceFor(null)}
        onSubmit={(values) => createInterfaceMutation.mutate({ ...values, module: interfaceFor!.code })}
      />
      <ActionDialog
        interfaceLabel={actionFor?.label ?? null}
        loading={addActionMutation.isPending}
        onClose={() => setActionFor(null)}
        onSubmit={(values) => addActionMutation.mutate(values)}
      />
      <EditDialog editing={editing} onClose={() => setEditing(null)} onSaved={refresh} />
    </IamPage>
  );
}

function EditDialog({ editing, onClose, onSaved }: { editing: Editing; onClose: () => void; onSaved: () => void }) {
  const [label, setLabel] = useState("");
  const [link, setLink] = useState("");
  const [icon, setIcon] = useState("");

  useEffect(() => {
    if (!editing) return;
    setLabel(editing.item.label);
    setLink(editing.item.link ?? "");
    setIcon(editing.item.icon ?? "");
  }, [editing]);

  const mutation = useMutation({
    mutationFn: () => {
      if (!editing) return Promise.resolve(null);
      const payload = { label: label.trim(), link: link.trim() || undefined, icon: icon.trim() || undefined };
      return editing.kind === "module"
        ? iamService.updateModule(editing.item.code, payload)
        : iamService.updateInterface(editing.item.code, payload);
    },
    onSuccess: () => {
      onSaved();
      onClose();
      toast.success("Catálogo actualizado.");
    },
    onError: (error: Error) => toast.error(iamErrorMessage(error)),
  });

  return (
    <Dialog open={editing !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing?.kind === "module" ? "Editar módulo" : "Editar pantalla"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Etiqueta</Label>
            <Input value={label} maxLength={100} onChange={(event) => setLabel(event.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Enlace</Label>
            <Input value={link} maxLength={200} onChange={(event) => setLink(event.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Ícono</Label>
            <Input value={icon} maxLength={50} onChange={(event) => setIcon(event.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button disabled={!label.trim() || mutation.isPending} onClick={() => mutation.mutate()}>
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
