import { usePermission } from "@/hooks/use-access";
import { P } from "@/lib/permissions";

export interface UserPermissions {
    canResetPassword: boolean;
    canBlock: boolean;
    canChangeStatus: boolean;
    canManage: boolean;
}

export function useUserPermissions(): UserPermissions {
    const canResetPassword = usePermission(P.users.resetPassword);
    const canBlock = usePermission(P.users.block);
    const canChangeStatus = usePermission(P.users.status);
    return { canResetPassword, canBlock, canChangeStatus, canManage: canResetPassword || canBlock || canChangeStatus };
}
