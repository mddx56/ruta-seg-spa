import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Ban, KeyRound, Pencil, Power } from "lucide-react";
import type { ReactNode } from "react";

import { CopyButton } from "@/components/common/copy-button";
import { DetailField } from "@/components/data-view/detail-field";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/types/schemas";
import type { UserPermissions } from "../lib/use-user-permissions";
import type { UserActions } from "./user-actions";
import { RoleBadge, StateBadge, UserAvatar, VerifiedBadge } from "./user-cells";

interface UserDetailSheetProps {
    open: boolean;
    user?: User;
    isLoading: boolean;
    permissions: UserPermissions;
    actions: Omit<UserActions, "onView">;
    onClose: () => void;
}

const dateTime = (value?: string) => (value ? format(new Date(value), "dd MMM yyyy, HH:mm", { locale: es }) : "—");

function CopyableField({ label, value }: { label: string; value?: string }) {
    return (
        <DetailField label={label}>
            <span className="flex items-center gap-1">
                <span className="truncate">{value || "—"}</span>
                {value && <CopyButton value={value} label={label.toLowerCase()} />}
            </span>
        </DetailField>
    );
}

function Section({ children }: { children: ReactNode }) {
    return <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">{children}</dl>;
}

export function UserDetailSheet({ open, user, isLoading, permissions, actions, onClose }: UserDetailSheetProps) {
    return (
        <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
            <SheetContent className="w-full overflow-y-auto sm:max-w-md">
                {isLoading || !user ? (
                    <div className="space-y-4 pt-8">
                        <Skeleton className="h-16 w-16 rounded-full" />
                        <Skeleton className="h-6 w-40" />
                        <Skeleton className="h-4 w-56" />
                        <Skeleton className="h-40 w-full" />
                    </div>
                ) : (
                    <>
                        <SheetHeader className="items-start gap-3 text-left">
                            <UserAvatar user={user} className="h-16 w-16" />
                            <div className="space-y-1">
                                <SheetTitle className="text-2xl">{user.name}</SheetTitle>
                                <SheetDescription>@{user.username || user.id.slice(0, 8)}</SheetDescription>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                <RoleBadge user={user} />
                                <StateBadge user={user} />
                                <VerifiedBadge verified={user.is_verified} />
                            </div>
                        </SheetHeader>

                        <div className="mt-4 flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => actions.onEdit(user)}>
                                <Pencil className="mr-2 h-4 w-4" /> Editar
                            </Button>
                            {permissions.canResetPassword && (
                                <Button size="sm" variant="outline" onClick={() => actions.onResetPassword(user)}>
                                    <KeyRound className="mr-2 h-4 w-4" /> Contraseña
                                </Button>
                            )}
                            {permissions.canBlock && (
                                <Button size="sm" variant="outline" onClick={() => actions.onToggleBlocked(user)}>
                                    <Ban className="mr-2 h-4 w-4" /> {user.is_blocked ? "Desbloquear" : "Bloquear"}
                                </Button>
                            )}
                            {permissions.canChangeStatus && (
                                <Button size="sm" variant="outline" onClick={() => actions.onToggleStatus(user)}>
                                    <Power className="mr-2 h-4 w-4" /> {user.status === false ? "Habilitar" : "Deshabilitar"}
                                </Button>
                            )}
                        </div>

                        <div className="mt-6 space-y-6">
                            <Section>
                                <CopyableField label="Correo" value={user.email} />
                                <CopyableField label="Teléfono" value={user.telp_number} />
                                <CopyableField label="Usuario" value={user.username} />
                                <CopyableField label="ID" value={user.id} />
                            </Section>
                            <Section>
                                <DetailField label="Registrado">{dateTime(user.created_at)}</DetailField>
                                <DetailField label="Actualizado">{dateTime(user.updated_at)}</DetailField>
                            </Section>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
