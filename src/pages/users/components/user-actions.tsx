import { Ban, Eye, KeyRound, Pencil, Power } from "lucide-react";

import { RowMenu, type RowMenuItem } from "@/components/data-view/row-menu";
import type { User } from "@/types/schemas";
import type { UserPermissions } from "../lib/use-user-permissions";

export interface UserActions {
    onView: (user: User) => void;
    onEdit: (user: User) => void;
    onResetPassword: (user: User) => void;
    onToggleBlocked: (user: User) => void;
    onToggleStatus: (user: User) => void;
}

function menuItems(user: User, actions: UserActions, permissions: UserPermissions): RowMenuItem[] {
    const enabled = user.status !== false;
    return [
        { label: "Ver detalle", icon: Eye, onSelect: () => actions.onView(user) },
        { label: "Editar", icon: Pencil, onSelect: () => actions.onEdit(user) },
        { label: "Resetear contraseña", icon: KeyRound, onSelect: () => actions.onResetPassword(user), hidden: !permissions.canResetPassword, separated: true },
        { label: user.is_blocked ? "Desbloquear" : "Bloquear", icon: Ban, onSelect: () => actions.onToggleBlocked(user), hidden: !permissions.canBlock },
        { label: enabled ? "Deshabilitar" : "Habilitar", icon: Power, onSelect: () => actions.onToggleStatus(user), hidden: !permissions.canChangeStatus, separated: true, destructive: enabled },
    ];
}

interface UserRowMenuProps {
    user: User;
    actions: UserActions;
    permissions: UserPermissions;
    compact?: boolean;
}

export function UserRowMenu({ user, actions, permissions, compact }: UserRowMenuProps) {
    return <RowMenu items={menuItems(user, actions, permissions)} compact={compact} />;
}
