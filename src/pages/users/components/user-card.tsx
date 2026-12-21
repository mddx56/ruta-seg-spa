import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/types/schemas";
import type { UserPermissions } from "../lib/use-user-permissions";
import { UserRowMenu, type UserActions } from "./user-actions";
import { ContactCell, RoleBadge, StateBadge, UserIdentity } from "./user-cells";

interface UserCardProps {
    user: User;
    actions: UserActions;
    permissions: UserPermissions;
}

export function UserCard({ user, actions, permissions }: UserCardProps) {
    return (
        <Card className="cursor-pointer space-y-3 p-3 transition-shadow hover:shadow-md" onClick={() => actions.onView(user)}>
            <div className="flex items-start justify-between gap-2">
                <UserIdentity user={user} />
                <UserRowMenu user={user} actions={actions} permissions={permissions} compact />
            </div>
            <ContactCell user={user} />
            <div className="flex flex-wrap gap-1.5">
                <RoleBadge user={user} />
                <StateBadge user={user} />
            </div>
        </Card>
    );
}

export function UserCardSkeleton() {
    return (
        <Card className="space-y-3 p-3">
            <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-20" />
                </div>
            </div>
            <Skeleton className="h-3 w-36" />
        </Card>
    );
}
