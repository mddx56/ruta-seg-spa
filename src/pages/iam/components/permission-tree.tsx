import { useMemo, useState } from "react";
import { ChevronRight, Lock, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { CatalogAction, CatalogInterface, CatalogModule, IamScope } from "@/types/iam";
import { REASON_LABELS } from "./iam-labels";

export type Grants = Record<string, IamScope>;

type Props = {
  modules: CatalogModule[];
  grants: Grants;
  onChange: (grants: Grants) => void;
  readOnly?: boolean;
};

const VIEW = "view";
const GRANTED: IamScope = "tenant";

function reasonOf(iface: CatalogInterface, action: CatalogAction): string | undefined {
  return action.disabled_reason || iface.disabled_reason || (iface.status ? undefined : "catalog_inactive");
}

const actionName = (action: CatalogAction) => action.label.split(" · ")[0];

const isGrantable = (iface: CatalogInterface, action: CatalogAction) => !action.deprecated && !reasonOf(iface, action);

function countOf(iface: CatalogInterface, grants: Grants) {
  const grantable = iface.actions.filter((action) => isGrantable(iface, action)).length;
  const granted = iface.actions.filter((action) => grants[action.permission]).length;
  return { grantable, granted };
}

function applyInterface(next: Grants, iface: CatalogInterface, checked: boolean) {
  iface.actions.forEach((action) => {
    if (checked && isGrantable(iface, action)) next[action.permission] = GRANTED;
    if (!checked) delete next[action.permission];
  });
}

function applyAction(next: Grants, iface: CatalogInterface, action: CatalogAction, checked: boolean) {
  if (checked) {
    next[action.permission] = GRANTED;
    if (action.action !== VIEW) {
      const view = iface.actions.find((item) => item.action === VIEW);
      if (view && isGrantable(iface, view)) next[view.permission] = GRANTED;
    }
    return;
  }
  delete next[action.permission];
  if (action.action === VIEW) iface.actions.forEach((item) => delete next[item.permission]);
}

function triState(granted: number, grantable: number): boolean | "indeterminate" {
  if (granted === 0) return false;
  return granted >= grantable ? true : "indeterminate";
}

export function PermissionTree({ modules, grants, onChange, readOnly = false }: Props) {
  const [query, setQuery] = useState("");
  const [onlyGranted, setOnlyGranted] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const needle = query.trim().toLowerCase();

  const visible = useMemo(() => {
    return modules
      .map((module) => {
        const moduleMatches = module.label.toLowerCase().includes(needle);
        const interfaces = module.interfaces.filter((iface) => {
          const matches =
            !needle ||
            moduleMatches ||
            iface.label.toLowerCase().includes(needle) ||
            iface.actions.some((action) => action.label.toLowerCase().includes(needle));
          const hasGrants = iface.actions.some((action) => grants[action.permission]);
          return matches && (!onlyGranted || hasGrants);
        });
        return { module, interfaces };
      })
      .filter(({ interfaces }) => interfaces.length > 0);
  }, [modules, grants, needle, onlyGranted]);

  const forceOpen = needle !== "" || onlyGranted;
  const isOpen = (code: string) => forceOpen || (open[code] ?? false);
  const setAll = (value: boolean) => setOpen(Object.fromEntries(modules.map((module) => [module.code, value])));

  const update = (change: (next: Grants) => void) => {
    const next = { ...grants };
    change(next);
    onChange(next);
  };

  return (
    <TooltipProvider delayDuration={150}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar módulo, pantalla o acción"
              className="pl-8"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={onlyGranted} onCheckedChange={setOnlyGranted} />
            Solo concedidos
          </label>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="secondary">{Object.keys(grants).length} permisos</Badge>
            <Button variant="ghost" size="sm" onClick={() => setAll(true)}>
              Expandir todo
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setAll(false)}>
              Colapsar todo
            </Button>
          </div>
        </div>

        <div className="rounded-lg border">
          {visible.map(({ module, interfaces }) => {
            const totals = interfaces.reduce(
              (sum, iface) => {
                const { grantable, granted } = countOf(iface, grants);
                return { grantable: sum.grantable + grantable, granted: sum.granted + granted };
              },
              { grantable: 0, granted: 0 },
            );
            return (
              <Collapsible
                key={module.code}
                open={isOpen(module.code)}
                onOpenChange={(value) => setOpen((current) => ({ ...current, [module.code]: value }))}
                className="border-b last:border-b-0"
              >
                <div className="flex items-center gap-2 px-3 py-2.5 hover:bg-muted/50">
                  <CollapsibleTrigger className="group flex flex-1 items-center gap-2 text-left">
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
                    <span className="font-medium">{module.label}</span>
                    {module.kind === "platform" && <Badge variant="secondary">Plataforma</Badge>}
                    {!module.status && <Badge variant="outline">Inactivo</Badge>}
                  </CollapsibleTrigger>
                  <span className="text-xs text-muted-foreground">
                    {totals.granted}/{totals.grantable}
                  </span>
                  <Checkbox
                    checked={triState(totals.granted, totals.grantable)}
                    disabled={readOnly || totals.grantable === 0}
                    aria-label={`Todo ${module.label}`}
                    onCheckedChange={(value) =>
                      update((next) => interfaces.forEach((iface) => applyInterface(next, iface, value === true)))
                    }
                  />
                </div>
                <CollapsibleContent>
                  <ul className="ml-5 border-l pb-2 pl-3">
                    {interfaces.map((iface) => {
                      const { grantable, granted } = countOf(iface, grants);
                      const ifaceReason = iface.disabled_reason || (iface.status ? undefined : "catalog_inactive");
                      return (
                        <li key={iface.code} className="space-y-2 rounded-md px-2 py-2 hover:bg-muted/40">
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={triState(granted, grantable)}
                              disabled={readOnly || grantable === 0}
                              aria-label={`Todo ${iface.label}`}
                              onCheckedChange={(value) => update((next) => applyInterface(next, iface, value === true))}
                            />
                            <span className="text-sm font-medium">{iface.label}</span>
                            <span className="hidden text-xs text-muted-foreground sm:inline">{iface.link}</span>
                            {ifaceReason && <DisabledHint reason={ifaceReason} />}
                          </div>
                          <div className="flex flex-wrap gap-1.5 pl-6">
                            {iface.actions
                              .filter((action) => !action.deprecated || grants[action.permission])
                              .map((action) => (
                                <ActionPill
                                  key={action.permission}
                                  action={action}
                                  on={Boolean(grants[action.permission])}
                                  reason={reasonOf(iface, action)}
                                  disabled={readOnly}
                                  onToggle={(value) => update((next) => applyAction(next, iface, action, value))}
                                />
                              ))}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
          {visible.length === 0 && (
            <p className="p-6 text-center text-sm text-muted-foreground">No hay resultados para mostrar.</p>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

type PillProps = {
  action: CatalogAction;
  on: boolean;
  reason?: string;
  disabled: boolean;
  onToggle: (value: boolean) => void;
};

function ActionPill({ action, on, reason, disabled, onToggle }: PillProps) {
  const locked = Boolean(reason) && !on;
  const pill = (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled || locked}
      onClick={() => onToggle(!on)}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        on
          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
          : "bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        (disabled || locked) && "cursor-not-allowed opacity-50",
        action.deprecated && "border-dashed",
      )}
    >
      {locked && <Lock className="h-3 w-3" />}
      {actionName(action)}
    </button>
  );
  if (!reason) return pill;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span>{pill}</span>
      </TooltipTrigger>
      <TooltipContent>{REASON_LABELS[reason] ?? reason}</TooltipContent>
    </Tooltip>
  );
}

export function DisabledHint({ reason }: { reason: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Lock className="h-3.5 w-3.5 text-muted-foreground" />
      </TooltipTrigger>
      <TooltipContent>{REASON_LABELS[reason] ?? reason}</TooltipContent>
    </Tooltip>
  );
}
