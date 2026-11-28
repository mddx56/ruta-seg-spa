import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { iamService } from "@/services/iam-service";
import { userService } from "@/services/user-service";
import type { User } from "@/types/schemas";
import type { UserRolePreview } from "@/types/iam";
import { IamPage, Spinner } from "./components/iam-page";
import { iamErrorMessage } from "./components/iam-labels";

const PAGE_SIZE = 20;

type Pending = { users: User[]; roleId: string; preview: UserRolePreview | null };

export default function UserRolesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkRole, setBulkRole] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);

  const { data: usersPage, isLoading } = useQuery({
    queryKey: ["iam", "users", page],
    queryFn: () => userService.getUsers(page, PAGE_SIZE),
  });
  const { data: roles = [] } = useQuery({ queryKey: ["iam", "roles", "tenant"], queryFn: () => iamService.listRoles("tenant") });

  const users = usersPage?.data ?? [];
  const maxPage = usersPage?.pagination?.max_page ?? 1;
  const assignable = roles.filter((role) => role.status);
  const roleName = (id: string) => roles.find((role) => role.id === id)?.name ?? "";

  const onError = (error: Error) => toast.error(iamErrorMessage(error));

  const previewMutation = useMutation({
    mutationFn: ({ user, roleId }: { user: User; roleId: string }) => iamService.previewUserRole(user.id, roleId),
    onSuccess: (preview, { user, roleId }) => setPending({ users: [user], roleId, preview }),
    onError,
  });

  const applyMutation = useMutation({
    mutationFn: ({ users: targets, roleId }: Pending) =>
      targets.length === 1
        ? iamService.changeUserRole(targets[0].id, roleId)
        : iamService.changeUserRoleBulk(
            targets.map((user) => user.id),
            roleId,
          ),
    onSuccess: () => {
      toast.success("Rol asignado.");
      setPending(null);
      setSelected([]);
      setBulkRole("");
      queryClient.invalidateQueries({ queryKey: ["iam"] });
    },
    onError,
  });

  const toggle = (id: string, checked: boolean) =>
    setSelected((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));

  const startBulk = () => {
    const targets = users.filter((user) => selected.includes(user.id));
    if (targets.length && bulkRole) setPending({ users: targets, roleId: bulkRole, preview: null });
  };

  return (
    <IamPage title="Usuarios y roles" description="Asigna un rol a cada usuario, uno por uno o en lote.">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={bulkRole} onValueChange={setBulkRole}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Rol para la selección" />
          </SelectTrigger>
          <SelectContent>
            {assignable.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button disabled={!selected.length || !bulkRole} onClick={startBulk}>
          Asignar a {selected.length || ""} seleccionados
        </Button>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10" />
                <TableHead>Usuario</TableHead>
                <TableHead>Rol actual</TableHead>
                <TableHead className="w-[240px]">Nuevo rol</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <Checkbox checked={selected.includes(user.id)} onCheckedChange={(value) => toggle(user.id, value === true)} />
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.email}</div>
                  </TableCell>
                  <TableCell className="text-sm">{user.role_literal || user.role}</TableCell>
                  <TableCell>
                    <Select value="" onValueChange={(roleId) => previewMutation.mutate({ user, roleId })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Cambiar a…" />
                      </SelectTrigger>
                      <SelectContent>
                        {assignable.map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
          {page} / {maxPage}
        </span>
        <Button variant="outline" size="sm" disabled={page >= maxPage} onClick={() => setPage((current) => current + 1)}>
          Siguiente
        </Button>
      </div>

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Asignar rol «{pending ? roleName(pending.roleId) : ""}»</DialogTitle>
            <DialogDescription>
              {pending && pending.users.length > 1
                ? `Se cambiará el rol de ${pending.users.length} usuarios.`
                : `Usuario: ${pending?.users[0]?.name ?? ""}`}
            </DialogDescription>
          </DialogHeader>
          {pending?.preview && (
            <div className="space-y-2 text-sm">
              <p>
                {pending.preview.from_role || "Sin rol"} → <span className="font-medium">{pending.preview.to_role}</span>
              </p>
              <p className="text-green-600">Gana {pending.preview.added.length} permiso(s)</p>
              <p className="text-destructive">Pierde {pending.preview.removed.length} permiso(s)</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPending(null)} disabled={applyMutation.isPending}>
              Cancelar
            </Button>
            <Button disabled={applyMutation.isPending} onClick={() => pending && applyMutation.mutate(pending)}>
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </IamPage>
  );
}
