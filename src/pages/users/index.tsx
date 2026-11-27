import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Plus, Search, X, Users, UserCheck, UserX } from "lucide-react";
import { PaginationState } from "@tanstack/react-table";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { userService } from "@/services/user-service";
import { dashboardService } from "@/services/dashboard-service";
import { User, UserFormValues } from "@/types/schemas";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { UserModal } from "./components/user-modal";
import { AlertModal } from "@/components/custom/alert-modal";
import { toast } from "react-hot-toast";
import { AdminResetPasswordModal } from "./components/admin-reset-password-modal";
import { useAuthStore } from "@/stores/auth-store";
import { isAdminRole } from "@/lib/roles";

export default function UsersPage() {
  const { user: authUser } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetUser, setResetUser] = useState<User | null>(null);
  const [blockConfirmOpen, setBlockConfirmOpen] = useState(false);
  const [blockTarget, setBlockTarget] = useState<{ user: User; next: boolean } | null>(null);
  const [blockingIds, setBlockingIds] = useState<Record<string, boolean>>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchValue, setSearchValue] = useState("");


  const queryClient = useQueryClient();

  const isAdmin = useMemo(() => {
    const role = (authUser?.role ? String(authUser.role) : "").trim().toLowerCase();
    const roleLiteral = (authUser as any)?.role_literal;
    return isAdminRole(role) || roleLiteral === "Administrador";
  }, [authUser]);

  const { data, isLoading } = useQuery({
    queryKey: ["users", pagination.pageIndex, pagination.pageSize],
    queryFn: () =>
      userService.getUsers(pagination.pageIndex + 1, pagination.pageSize),
  });

  const { data: statsResponse, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => dashboardService.getStats(),
  });
  const stats = statsResponse?.data;

  const statCards = [
    { title: "Total Usuarios", value: stats?.total_users ?? 0, icon: Users },
    { title: "Con Instalaciones", value: stats?.users_with_installations ?? 0, icon: UserCheck },
    { title: "Suspendidos", value: stats?.suspended_users ?? 0, icon: UserX },
  ];

  const createMutation = useMutation({
    mutationFn: (data: UserFormValues) => userService.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setOpen(false);
      toast.success("Usuario creado exitosamente.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Algo salio mal.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UserFormValues }) =>
      userService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setOpen(false);
      setSelectedUser(null);
      toast.success("Usuario actualizado exitosamente.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Algo salio mal.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => userService.toggleUserStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setDeleteOpen(false);
      if (selectedUser) {
        toast.success(selectedUser.status !== false ? "Usuario deshabilitado exitosamente." : "Usuario habilitado exitosamente.");
      } else {
        toast.success("Estado modificado exitosamente.");
      }
      setSelectedUser(null);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Algo salio mal.");
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async ({ userId, new_password }: { userId: string; new_password: string }) =>
      userService.adminResetPassword(userId, { new_password }),
    onSuccess: () => {
      setResetOpen(false);
      setResetUser(null);
      toast.success("Contraseña reseteada correctamente.");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Algo salió mal.");
    },
  });

  const blockMutation = useMutation({
    mutationFn: async ({ userId, next }: { userId: string; next: boolean }) =>
      userService.setUserBlocked(userId, next),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(variables.next ? "Usuario bloqueado." : "Usuario desbloqueado.");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Algo salió mal.");
    },
    onSettled: (_d, _e, vars) => {
      if (vars?.userId) {
        setBlockingIds((prev) => {
          const { [vars.userId]: _, ...rest } = prev;
          return rest;
        });
      }
      setBlockConfirmOpen(false);
      setBlockTarget(null);
    },
  });

  const onEdit = (user: User) => {
    setSelectedUser(user);
    setOpen(true);
  };

  const onDelete = (user: User) => {
    setSelectedUser(user);
    setDeleteOpen(true);
  };

  const onResetPassword = (user: User) => {
    if (!isAdmin) return;
    setResetUser(user);
    setResetOpen(true);
  };

  const onToggleBlocked = (user: User, next: boolean) => {
    if (!isAdmin) return;
    setBlockTarget({ user, next });
    setBlockConfirmOpen(true);
  };

  const isBlocking = (userId: string) => !!blockingIds[userId];

  const onSubmit = (data: UserFormValues) => {
    if (selectedUser) {
      updateMutation.mutate({ id: selectedUser.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const onDeleteConfirm = () => {
    if (selectedUser) {
      deleteMutation.mutate(selectedUser.id);
    }
  };

  return (
    <Layout>
      <LayoutHeader>
        <TopNav links={topNav} />
        <div className="ml-auto flex items-center space-x-4">
          <ThemeSwitch />
          <UserNav />
        </div>
      </LayoutHeader>

      <LayoutBody className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between space-y-2"
        >
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Usuarios</h2>
            <p className="text-sm text-muted-foreground">
              Cuentas con acceso al sistema y su estado.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="relative w-full max-w-[220px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="pl-9 pr-9"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => setSearchValue("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground opacity-70 hover:opacity-100"
                >
                  <span className="sr-only">Limpiar búsqueda</span>
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button onClick={() => { setSelectedUser(null); setOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" /> Agregar
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="grid gap-3 sm:grid-cols-3"
        >
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardContent className="flex items-center gap-3 p-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground leading-none truncate">{stat.title}</p>
                    {statsLoading ? (
                      <div className="h-6 w-10 bg-muted animate-pulse rounded mt-1.5" />
                    ) : (
                      <p className="text-xl font-bold leading-none mt-1.5">{stat.value}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="h-full flex-1 flex-col space-y-8 md:flex"
        >
          <DataTable
            columns={columns(onEdit, onDelete, {
              isAdmin,
              onToggleBlocked,
              isBlocking,
              onResetPassword,
            })}
            data={data?.data || []}
            pageCount={data?.pagination?.max_page || 0}
            pagination={pagination}
            onPaginationChange={setPagination}
            isLoading={isLoading}
            searchValue={searchValue}
          />
        </motion.div>

        <UserModal
          isOpen={open}
          onClose={() => {
            setOpen(false);
            setSelectedUser(null);
          }}
          onConfirm={onSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
          initialData={selectedUser}
        />

        <AlertModal
          isOpen={deleteOpen}
          onClose={() => {
            setDeleteOpen(false);
            setSelectedUser(null);
          }}
          onConfirm={onDeleteConfirm}
          loading={deleteMutation.isPending}
          title={selectedUser?.status !== false ? "¿Deshabilitar usuario?" : "¿Habilitar usuario?"}
          description={selectedUser ? `¿Seguro que deseas ${selectedUser.status !== false ? "deshabilitar" : "habilitar"} el acceso de ${selectedUser.name}?` : "Confirma la acción."}
          confirmLabel={selectedUser?.status !== false ? "Deshabilitar" : "Habilitar"}
        />

        <AlertModal
          isOpen={blockConfirmOpen}
          onClose={() => {
            setBlockConfirmOpen(false);
            setBlockTarget(null);
          }}
          onConfirm={() => {
            if (!blockTarget) return;
            setBlockingIds((prev) => ({ ...prev, [blockTarget.user.id]: true }));
            blockMutation.mutate({ userId: blockTarget.user.id, next: blockTarget.next });
          }}
          loading={blockMutation.isPending}
          title={blockTarget?.next ? "¿Bloquear usuario?" : "¿Desbloquear usuario?"}
          description={
            blockTarget
              ? `¿Seguro que deseas ${blockTarget.next ? "bloquear" : "desbloquear"} a ${blockTarget.user.name}?`
              : "Confirma la acción."
          }
          confirmLabel={blockTarget?.next ? "Bloquear" : "Desbloquear"}
        />

        <AdminResetPasswordModal
          isOpen={resetOpen}
          onClose={() => {
            setResetOpen(false);
            setResetUser(null);
          }}
          user={resetUser}
          loading={resetPasswordMutation.isPending}
          onConfirm={async ({ new_password }) => {
            if (!resetUser) return;
            resetPasswordMutation.mutate({ userId: resetUser.id, new_password });
          }}
        />
      </LayoutBody>
    </Layout>
  );
}
