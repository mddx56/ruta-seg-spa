import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CatalogClient } from "@/types/iam";
import { CLIENT_LABELS } from "./iam-labels";

export const toSlug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

type Draft = { action: string; label: string };

const DEFAULT_ACTIONS: Draft[] = [
  { action: "view", label: "Ver" },
  { action: "create", label: "Crear" },
  { action: "update", label: "Editar" },
];

type ModuleProps = {
  open: boolean;
  loading: boolean;
  onClose: () => void;
  onSubmit: (values: { code: string; label: string; icon?: string; kind: string }) => void;
};

export function ModuleDialog({ open, loading, onClose, onSubmit }: ModuleProps) {
  const [label, setLabel] = useState("");
  const [code, setCode] = useState("");
  const [icon, setIcon] = useState("");
  const [codeTouched, setCodeTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLabel("");
    setCode("");
    setIcon("");
    setCodeTouched(false);
  }, [open]);

  const valid = label.trim() !== "" && code.length >= 2;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo módulo</DialogTitle>
          <DialogDescription>Un módulo agrupa pantallas, por ejemplo «Reportes».</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Nombre</Label>
            <Input
              value={label}
              maxLength={100}
              onChange={(event) => {
                setLabel(event.target.value);
                if (!codeTouched) setCode(toSlug(event.target.value));
              }}
            />
          </div>
          <div className="space-y-1">
            <Label>Código</Label>
            <Input
              value={code}
              maxLength={50}
              onChange={(event) => {
                setCodeTouched(true);
                setCode(toSlug(event.target.value));
              }}
            />
          </div>
          <div className="space-y-1">
            <Label>Ícono (opcional)</Label>
            <Input value={icon} maxLength={50} onChange={(event) => setIcon(event.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            disabled={!valid || loading}
            onClick={() => onSubmit({ code, label: label.trim(), icon: icon.trim() || undefined, kind: "tenant" })}
          >
            Crear
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type InterfaceValues = {
  client: string;
  slug: string;
  label: string;
  link: string;
  icon?: string;
  actions: Draft[];
};

type InterfaceProps = {
  moduleLabel: string | null;
  clients: CatalogClient[];
  loading: boolean;
  onClose: () => void;
  onSubmit: (values: InterfaceValues) => void;
};

export function InterfaceDialog({ moduleLabel, clients, loading, onClose, onSubmit }: InterfaceProps) {
  const open = moduleLabel !== null;
  const [client, setClient] = useState("web");
  const [label, setLabel] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [link, setLink] = useState("");
  const [icon, setIcon] = useState("");
  const [actions, setActions] = useState<Draft[]>(DEFAULT_ACTIONS);

  useEffect(() => {
    if (!open) return;
    setClient("web");
    setLabel("");
    setSlug("");
    setSlugTouched(false);
    setLink("");
    setIcon("");
    setActions(DEFAULT_ACTIONS);
  }, [open]);

  const editAction = (index: number, change: Partial<Draft>) =>
    setActions((current) => current.map((item, position) => (position === index ? { ...item, ...change } : item)));

  const cleanActions = actions.filter((item) => item.action && item.label.trim());
  const valid = label.trim() !== "" && slug.length >= 2 && link.trim() !== "" && cleanActions.length > 0;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nueva pantalla en «{moduleLabel}»</DialogTitle>
          <DialogDescription>Cada acción que agregues será un permiso que se puede dar a los roles.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Cliente</Label>
            <Select value={client} onValueChange={setClient}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {clients.map((item) => (
                  <SelectItem key={item.code} value={item.code}>
                    {CLIENT_LABELS[item.code] ?? item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Nombre</Label>
              <Input
                value={label}
                maxLength={100}
                onChange={(event) => {
                  setLabel(event.target.value);
                  if (!slugTouched) setSlug(toSlug(event.target.value));
                }}
              />
            </div>
            <div className="space-y-1">
              <Label>Identificador</Label>
              <Input
                value={slug}
                maxLength={50}
                onChange={(event) => {
                  setSlugTouched(true);
                  setSlug(toSlug(event.target.value));
                }}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Enlace</Label>
              <Input value={link} placeholder="/reportes/ventas" maxLength={200} onChange={(event) => setLink(event.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Ícono (opcional)</Label>
              <Input value={icon} maxLength={50} onChange={(event) => setIcon(event.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Acciones</Label>
            {actions.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  className="w-[130px]"
                  placeholder="codigo"
                  value={item.action}
                  onChange={(event) => editAction(index, { action: toSlug(event.target.value) })}
                />
                <Input
                  placeholder="Nombre visible"
                  value={item.label}
                  onChange={(event) => editAction(index, { label: event.target.value })}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={actions.length === 1}
                  onClick={() => setActions((current) => current.filter((_, position) => position !== index))}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setActions((current) => [...current, { action: "", label: "" }])}>
              <Plus className="mr-1 h-4 w-4" /> Acción
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            disabled={!valid || loading}
            onClick={() =>
              onSubmit({ client, slug, label: label.trim(), link: link.trim(), icon: icon.trim() || undefined, actions: cleanActions })
            }
          >
            Crear
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type ActionProps = {
  interfaceLabel: string | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (values: Draft) => void;
};

export function ActionDialog({ interfaceLabel, loading, onClose, onSubmit }: ActionProps) {
  const open = interfaceLabel !== null;
  const [label, setLabel] = useState("");
  const [action, setAction] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLabel("");
    setAction("");
    setTouched(false);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva acción en «{interfaceLabel}»</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Nombre visible</Label>
            <Input
              value={label}
              maxLength={60}
              onChange={(event) => {
                setLabel(event.target.value);
                if (!touched) setAction(toSlug(event.target.value));
              }}
            />
          </div>
          <div className="space-y-1">
            <Label>Código</Label>
            <Input
              value={action}
              maxLength={40}
              onChange={(event) => {
                setTouched(true);
                setAction(toSlug(event.target.value));
              }}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button disabled={!label.trim() || action.length < 2 || loading} onClick={() => onSubmit({ action, label: label.trim() })}>
            Agregar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
