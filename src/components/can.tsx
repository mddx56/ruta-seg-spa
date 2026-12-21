import type { ReactNode } from 'react';

import { usePermission } from '@/hooks/use-access';

interface CanProps {
  permission: string;
  fallback?: ReactNode;
  children: ReactNode;
}

/** Oculta a quien no tiene el permiso. Solo oculta: la API es la que decide. */
export function Can({ permission, fallback = null, children }: CanProps) {
  return usePermission(permission) ? <>{children}</> : <>{fallback}</>;
}
