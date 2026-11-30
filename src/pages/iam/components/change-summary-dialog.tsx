import { FormDialog } from "@/components/custom/form-dialog";
import type { PermissionsDiff } from "@/types/iam";

type Props = {
  diff: PermissionsDiff | null;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

function Section({ title, tone, items }: { title: string; tone: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-1">
      <p className={`text-sm font-medium ${tone}`}>
        {title} ({items.length})
      </p>
      <ul className="space-y-0.5 text-xs text-muted-foreground">
        {items.map((item) => (
          <li key={item} className="font-mono">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ChangeSummaryDialog({ diff, loading, onCancel, onConfirm }: Props) {
  const empty = diff && diff.added.length + diff.removed.length === 0;
  return (
    <FormDialog
      title="Confirmar cambios"
      description={
        diff && diff.affected_users > 0
          ? `Afecta a ${diff.affected_users} usuario(s) con este rol.`
          : "Ningún usuario tiene este rol por ahora."
      }
      isOpen={diff !== null}
      onClose={onCancel}
      size="sm"
      loading={loading || Boolean(empty)}
      onConfirm={onConfirm}
      confirmLabel="Guardar cambios"
    >
      {diff && (
        <div className="space-y-4">
          {empty && <p className="text-sm text-muted-foreground">No hay cambios en los permisos.</p>}
          <Section title="Se agregan" tone="text-green-600" items={diff.added} />
          <Section title="Se quitan" tone="text-destructive" items={diff.removed} />
        </div>
      )}
    </FormDialog>
  );
}
