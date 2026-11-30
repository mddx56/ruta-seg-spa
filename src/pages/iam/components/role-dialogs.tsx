import { useEffect, useState } from "react";

import { FormDialog } from "@/components/custom/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { RoleSummary } from "@/types/iam";

const NONE = "none";

export type RoleFormValues = { name: string; description: string; baseId?: string };

type FormProps = {
  open: boolean;
  loading: boolean;
  allowBase: boolean;
  bases: RoleSummary[];
  initial?: { name: string; description: string; baseId?: string };
  title: string;
  onClose: () => void;
  onSubmit: (values: RoleFormValues) => void;
};

export function RoleFormDialog({ open, loading, allowBase, bases, initial, title, onClose, onSubmit }: FormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [baseId, setBaseId] = useState(NONE);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setDescription(initial?.description ?? "");
    setBaseId(initial?.baseId ?? NONE);
  }, [open, initial]);

  const valid = name.trim().length >= 2;

  return (
    <FormDialog
      title={title}
      description="El código del rol se genera a partir del nombre."
      isOpen={open}
      onClose={onClose}
      onConfirm={() =>
        onSubmit({ name: name.trim(), description: description.trim(), baseId: baseId === NONE ? undefined : baseId })
      }
      confirmLabel="Guardar"
      submitDisabled={!valid}
      loading={loading}
    >
      <div className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="role-name">Nombre</Label>
          <Input id="role-name" value={name} maxLength={100} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="role-description">Descripción</Label>
          <Textarea
            id="role-description"
            value={description}
            maxLength={500}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        {allowBase && (
          <div className="space-y-1">
            <Label>Partir de</Label>
            <Select value={baseId} onValueChange={setBaseId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Rol vacío</SelectItem>
                {bases.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                    {role.is_template ? " (plantilla)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </FormDialog>
  );
}

type DeleteProps = {
  role: RoleSummary | null;
  others: RoleSummary[];
  loading: boolean;
  onClose: () => void;
  onConfirm: (reassignTo?: string) => void;
};

export function DeleteRoleDialog({ role, others, loading, onClose, onConfirm }: DeleteProps) {
  const [reassignTo, setReassignTo] = useState("");

  useEffect(() => setReassignTo(""), [role]);

  const needsReassign = (role?.users ?? 0) > 0;
  const candidates = others.filter((other) => other.id !== role?.id && other.status && !other.is_template);

  return (
    <FormDialog
      title={`Eliminar rol «${role?.name ?? ""}»`}
      description={
        needsReassign
          ? `${role?.users} usuario(s) tienen este rol. Elige a qué rol pasarán.`
          : "Esta acción no se puede deshacer."
      }
      isOpen={role !== null}
      onClose={onClose}
      onConfirm={() => onConfirm(needsReassign ? reassignTo : undefined)}
      confirmLabel="Eliminar"
      submitDisabled={needsReassign && !reassignTo}
      loading={loading}
      destructive
    >
      {needsReassign && (
        <Select value={reassignTo} onValueChange={setReassignTo}>
          <SelectTrigger>
            <SelectValue placeholder="Rol de destino" />
          </SelectTrigger>
          <SelectContent>
            {candidates.map((candidate) => (
              <SelectItem key={candidate.id} value={candidate.id}>
                {candidate.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FormDialog>
  );
}
