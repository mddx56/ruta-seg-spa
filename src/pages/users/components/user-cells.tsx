import { Mail, Phone } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { User } from "@/types/schemas";
import { ROLE_LABELS, STATE_LABELS, userState } from "../lib/user-state";
import type { UserState } from "../lib/use-user-filters";

export const initialsOf = (name: string) =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

export function UserAvatar({ user, className }: { user: User; className?: string }) {
    return (
        <Avatar className={cn("h-10 w-10", className)}>
            <AvatarImage src={user.image_url} alt={user.name} className="object-cover" />
            <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
        </Avatar>
    );
}

export function UserIdentity({ user }: { user: User }) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <UserAvatar user={user} />
            <div className="min-w-0">
                <p className="truncate font-semibold" title={user.name}>{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">@{user.username || user.id.slice(0, 8)}</p>
            </div>
        </div>
    );
}

export function ContactCell({ user }: { user: User }) {
    return (
        <div className="min-w-0 space-y-0.5 text-xs">
            <p className="flex items-center gap-1.5">
                <Phone className="h-3 w-3 shrink-0 text-muted-foreground" />
                {user.telp_number || <span className="text-muted-foreground">Sin teléfono</span>}
            </p>
            <p className="flex items-center gap-1.5 text-muted-foreground">
                <Mail className="h-3 w-3 shrink-0" />
                <span className="truncate" title={user.email}>{user.email}</span>
            </p>
        </div>
    );
}

export function RoleBadge({ user }: { user: User }) {
    return <Badge variant="secondary">{user.role_literal || ROLE_LABELS[user.role] || user.role}</Badge>;
}

const STATE_STYLES: Record<UserState, string> = {
    activo: "border-green-500/40 text-green-600 dark:text-green-400",
    bloqueado: "border-destructive/50 text-destructive",
    deshabilitado: "border-muted-foreground/40 text-muted-foreground",
};

export function StateBadge({ user }: { user: User }) {
    const state = userState(user);
    return (
        <Badge variant="outline" className={STATE_STYLES[state]}>
            {STATE_LABELS[state]}
        </Badge>
    );
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
    return (
        <Badge variant="outline" className={verified ? "border-green-500/40 text-green-600 dark:text-green-400" : "text-muted-foreground"}>
            {verified ? "Verificado" : "Pendiente"}
        </Badge>
    );
}
