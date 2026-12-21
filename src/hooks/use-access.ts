import { useMemo } from 'react';

import { visibleLinks } from '@/lib/menu';
import { hasPermission, scopeOf } from '@/lib/permissions';
import { useAuthStore } from '@/stores/auth-store';

export const useAccess = () => useAuthStore((state) => state.access);

export const usePermission = (permission: string) =>
  useAuthStore((state) => hasPermission(state.access, permission));

export const useScope = (permission: string) => useAuthStore((state) => scopeOf(state.access, permission));

/** Ve los datos de toda la empresa (alcance tenant) y no solo los propios. */
export const useSeesWholeTenant = (permission: string) => useScope(permission) === 'tenant';

export const useIsPlatform = () => useAuthStore((state) => state.access?.all_access === true);

export function useVisibleLinks() {
  const access = useAccess();
  return useMemo(() => visibleLinks(access), [access]);
}
