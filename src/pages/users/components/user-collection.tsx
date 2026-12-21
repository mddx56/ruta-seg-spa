import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useMemo, type ReactNode } from "react";

import { DataPagination } from "@/components/data-view/data-pagination";
import { DataView } from "@/components/data-view/data-view";
import { usePersistedColumnVisibility } from "@/components/data-view/use-remembered-table";
import { serverTableOptions, type ServerPagination } from "@/components/data-view/use-server-pagination";
import type { ViewMode } from "@/components/data-view/use-view-mode";
import { cn } from "@/lib/utils";
import type { User } from "@/types/schemas";
import type { UserPermissions } from "../lib/use-user-permissions";
import { ColumnVisibility } from "@/components/data-view/column-visibility";
import { UserRowMenu, type UserActions } from "./user-actions";
import { UserCard, UserCardSkeleton } from "./user-card";
import { ContactCell, RoleBadge, StateBadge, UserIdentity, VerifiedBadge } from "./user-cells";

const NO_USERS: User[] = [];

interface UserCollectionProps {
    users?: User[];
    mode: ViewMode;
    isLoading: boolean;
    isFetching: boolean;
    permissions: UserPermissions;
    actions: UserActions;
    empty: ReactNode;
    pagination: ServerPagination;
}

const registeredAt = (user: User) => (user.created_at ? format(new Date(user.created_at), "dd MMM yyyy", { locale: es }) : "—");

export function UserCollection({ users = NO_USERS, mode, isLoading, isFetching, permissions, actions, empty, pagination }: UserCollectionProps) {
    const columns = useMemo<ColumnDef<User>[]>(
        () => [
            { id: "user", header: "Usuario", cell: ({ row }) => <UserIdentity user={row.original} />, enableHiding: false, meta: { className: "min-w-[220px]" } },
            { id: "contact", header: "Contacto", cell: ({ row }) => <ContactCell user={row.original} />, meta: { className: "max-w-[240px]", label: "Contacto" } },
            { id: "role", header: "Rol", cell: ({ row }) => <RoleBadge user={row.original} />, meta: { label: "Rol" } },
            { id: "verified", header: "Verificación", cell: ({ row }) => <VerifiedBadge verified={row.original.is_verified} />, meta: { label: "Verificación" } },
            { id: "state", header: "Estado", cell: ({ row }) => <StateBadge user={row.original} />, meta: { label: "Estado" } },
            ...(permissions.canManage
                ? [{ id: "created", header: "Registro", cell: ({ row }) => <span className="whitespace-nowrap text-sm">{registeredAt(row.original)}</span>, meta: { label: "Registro" } } as ColumnDef<User>]
                : []),
            {
                id: "actions",
                header: ({ table }) => <ColumnVisibility table={table} />,
                cell: ({ row }) => <UserRowMenu user={row.original} actions={actions} permissions={permissions} />,
                enableHiding: false,
                meta: { className: "w-[70px]" },
            },
        ],
        [permissions, actions],
    );

    const visibility = usePersistedColumnVisibility("users");

    const table = useReactTable({
        data: users,
        columns,
        getRowId: (user) => user.id,
        getCoreRowModel: getCoreRowModel(),
        ...serverTableOptions(pagination, undefined, visibility),
    });

    return (
        <div className={cn("flex min-h-[360px] flex-1 flex-col gap-4 transition-opacity", isFetching && !isLoading && "opacity-70")}>
            <DataView
                fill
                table={table}
                mode={mode}
                isLoading={isLoading}
                onRowClick={actions.onView}
                empty={empty}
                cardSkeleton={<UserCardSkeleton />}
                renderCard={(user) => <UserCard user={user} actions={actions} permissions={permissions} />}
            />
            {users.length > 0 && <DataPagination table={table} total={pagination.data?.total ?? 0} pageSizes={pagination.sizes} />}
        </div>
    );
}
