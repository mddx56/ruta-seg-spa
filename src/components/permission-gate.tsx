import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

import { useAccess } from '@/hooks/use-access';
import { isRouteAllowed } from '@/lib/menu';
import ForbiddenError from '@/pages/errors/forbidden-error';

/** Muestra la página 403 si el rol no tiene `view` de la pantalla. Solo oculta: la API es la que decide. */
export default function PermissionGate({ children }: { children: ReactNode }) {
  const access = useAccess();
  const { pathname } = useLocation();

  return isRouteAllowed(access, pathname) ? <>{children}</> : <ForbiddenError />;
}
