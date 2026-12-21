import { Navigate } from 'react-router-dom';

import { useAccess } from '@/hooks/use-access';
import { firstAllowedRoute } from '@/lib/menu';
import ForbiddenError from '@/pages/errors/forbidden-error';

export default function RoleRedirect() {
    const access = useAccess();
    const target = firstAllowedRoute(access);

    return target ? <Navigate to={target} replace /> : <ForbiddenError />;
}
