import { Ban, Eye, KeyRound, Pencil, Power } from "lucide-react";

import { RowMenu, type RowMenuItem } from "@/components/data-view/row-menu";
import type { User } from "@/types/schemas";

export interface UserActions {
    onView: (user: User) => void;
    onEdit: (user: User) => void;
    onResetPassword: (user: User) => void;
    onToggleBlocked: (user: User) => void;
    onToggleStatus: (user: User) => void;
}

function menuItems(user: User, actions: UserActions, isAdmin: boolean): RowMenuItem[] {
    const enabled = user.status !== false;
    return [
        { label: "Ver detalle", icon: Eye, onSelect: () => actions.onView(user) },
        { label: "Editar", icon: Pencil, onSelect: () => actions.onEdit(user) },
        { label: "Resetear contraseña", icon: KeyRound, onSelect: () => actions.onResetPassword(user), hidden: !isAdmin, separated: true },
        { label: user.is_blocked ? "Desbloquear" : "Bloquear", icon: Ban, onSelect: () => actions.onToggleBlocked(user), hidden: !isAdmin },
        { label: enabled ? "Deshabilitar" : "Habilitar", icon: Power, onSelect: () => actions.onToggleStatus(user), hidden: !isAdmin, separated: true, destructive: enabled },
    ];
}

interface UserRowMenuProps {
    user: User;
    actions: UserActions;
    isAdmin: boolean;
    compact?: boolean;
}

export function UserRowMenu({ user, actions, isAdmin, compact }: UserRowMenuProps) {
    return <RowMenu items={menuItems(user, actions, isAdmin)} compact={compact} />;
}
