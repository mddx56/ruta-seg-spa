import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { AlertModal } from "@/components/custom/alert-modal";
import { DataPage } from "@/components/data-view/data-page";
import { EmptyState } from "@/components/data-view/empty-state";
import { useViewMode } from "@/components/data-view/use-view-mode";
import { Button } from "@/components/ui/button";
import { isAdminRole } from "@/lib/roles";
import { userService } from "@/services/user-service";
import { useAuthStore } from "@/stores/auth-store";
import type { User } from "@/types/schemas";
import type { UserActions } from "./components/user-actions";
import { UserCollection } from "./components/user-collection";
import { UserDetailSheet } from "./components/user-detail-sheet";
import { UserFormDialog } from "./components/user-form-dialog";
import { ResetPasswordDialog } from "./components/reset-password-dialog";
import { UserToolbar } from "./components/user-toolbar";
import { PAGE_SIZES, toListParams, useUserFilters } from "./lib/use-user-filters";
import { useUserActions } from "./lib/use-user-actions";

type Dialog =
    | { type: "form"; user?: User }
    | { type: "status" | "block" | "reset"; user: User }
    | null;

export default function UsersPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id: detailId } = useParams<{ id: string }>();
    const isAdmin = isAdminRole(useAuthStore((state) => state.user?.role));

    const [filters, setFilters] = useUserFilters();
    const [mode, setMode] = useViewMode("users", "lista");
    const [dialog, setDialog] = useState<Dialog>(null);
    const { save, toggleStatus, setBlocked, resetPassword } = useUserActions();

    const { data: list, isLoading, isFetching, refetch } = useQuery({
        queryKey: ["users", "list", filters],
        queryFn: () => userService.listUsers(toListParams(filters)),
        placeholderData: keepPreviousData,
    });

    const listedUser = list?.data.find((user) => user.id === detailId);
    const { data: fetchedUser, isLoading: detailLoading } = useQuery({
        queryKey: ["users", "detail", detailId],
        queryFn: () => userService.getUserById(detailId as string),
        enabled: !!detailId && !listedUser,
    });

    const detailPath = (id?: string) => ({ pathname: id ? `/users/${id}` : "/users", search: location.search });
    const closeDetail = () => navigate(detailPath());
    const closeDialog = () => setDialog(null);

    const actions = useMemo<UserActions>(
        () => ({
            onView: (user) => navigate({ pathname: `/users/${user.id}`, search: location.search }),
            onEdit: (user) => setDialog({ type: "form", user }),
            onResetPassword: (user) => setDialog({ type: "reset", user }),
            onToggleBlocked: (user) => setDialog({ type: "block", user }),
            onToggleStatus: (user) => setDialog({ type: "status", user }),
        }),
        [navigate, location.search],
    );

    const hasFilters = !!(filters.q || filters.rol || filters.estado);
    const target = dialog?.user;

    const confirmStatus = () => target && toggleStatus.mutate(target, { onSettled: closeDialog });
    const confirmBlock = () => target && setBlocked.mutate({ user: target, blocked: !target.is_blocked }, { onSettled: closeDialog });

    return (
        <DataPage title="Usuarios" description="Cuentas con acceso al sistema y su estado.">
                <UserToolbar
                    filters={filters}
                    onChange={(changes) => setFilters(changes as Parameters<typeof setFilters>[0])}
                    total={list?.pagination.total}
                    mode={mode}
                    onModeChange={setMode}
                    onAdd={() => setDialog({ type: "form" })}
                    onRefresh={() => refetch()}
                    isRefreshing={isFetching}
                />

                <UserCollection
                    users={list?.data}
                    mode={mode}
                    isLoading={isLoading}
                    isFetching={isFetching}
                    isAdmin={isAdmin}
                    actions={actions}
                    empty={
                        <EmptyState
                            icon={UsersRound}
                            title={hasFilters ? "Ningún usuario coincide" : "Todavía no hay usuarios"}
                            description={hasFilters ? "Prueba con otra búsqueda o quita los filtros." : "Agrega el primero para empezar."}
                            action={
                                hasFilters ? (
                                    <Button variant="outline" onClick={() => setFilters({ q: null, rol: null, estado: null, page: 1 })}>
                                        Limpiar filtros
                                    </Button>
                                ) : (
                                    <Button onClick={() => setDialog({ type: "form" })}>
                                        <Plus className="mr-2 h-4 w-4" /> Agregar usuario
                                    </Button>
                                )
                            }
                        />
                    }
                    pagination={{
                        data: list?.pagination,
                        sizes: PAGE_SIZES,
                        onPageChange: (page) => setFilters({ page }),
                        onSizeChange: (size) => setFilters({ size, page: 1 }),
                    }}
                />

                <UserDetailSheet
                    open={!!detailId}
                    user={listedUser ?? fetchedUser}
                    isLoading={detailLoading}
                    isAdmin={isAdmin}
                    actions={actions}
                    onClose={closeDetail}
                />

                <UserFormDialog
                    isOpen={dialog?.type === "form"}
                    onClose={closeDialog}
                    user={dialog?.type === "form" ? dialog.user : undefined}
                    loading={save.isPending}
                    onConfirm={async (values) => {
                        await save.mutateAsync({ user: target, values });
                        closeDialog();
                    }}
                />

                <ResetPasswordDialog
                    user={dialog?.type === "reset" ? dialog.user : null}
                    onClose={closeDialog}
                    loading={resetPassword.isPending}
                    onConfirm={({ new_password }) => target && resetPassword.mutate({ user: target, newPassword: new_password }, { onSuccess: closeDialog })}
                />

                <AlertModal
                    isOpen={dialog?.type === "status"}
                    onClose={closeDialog}
                    onConfirm={confirmStatus}
                    loading={toggleStatus.isPending}
                    title={target?.status === false ? "¿Habilitar usuario?" : "¿Deshabilitar usuario?"}
                    description={`¿Seguro que deseas ${target?.status === false ? "habilitar" : "deshabilitar"} el acceso de ${target?.name}?`}
                    confirmLabel={target?.status === false ? "Habilitar" : "Deshabilitar"}
                />

                <AlertModal
                    isOpen={dialog?.type === "block"}
                    onClose={closeDialog}
                    onConfirm={confirmBlock}
                    loading={setBlocked.isPending}
                    title={target?.is_blocked ? "¿Desbloquear usuario?" : "¿Bloquear usuario?"}
                    description={`¿Seguro que deseas ${target?.is_blocked ? "desbloquear" : "bloquear"} a ${target?.name}?`}
                    confirmLabel={target?.is_blocked ? "Desbloquear" : "Bloquear"}
                />
        </DataPage>
    );
}
