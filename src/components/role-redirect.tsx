import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';
import rolePermissionsData from '@/data/role-permissions.json';
import { sidelinks, SideLink } from '@/data/sidelinks';

// Assert the type of rolePermissions
const rolePermissions: Record<string, string[]> = rolePermissionsData;

export default function RoleRedirect() {
    const { user } = useAuthStore();
    const navigate = useNavigate();

    useEffect(() => {
        // If user is not present but we are in a protected route, 
        // the protected route wrapper usually handles redirect to login.
        // But just in case:
        if (!user || !user.role) {
            return;
        }

        const rawRole = user.role;
        const roleKey = (typeof rawRole === 'string' ? rawRole : '').trim();
        const permissions =
            rolePermissions[roleKey] ??
            rolePermissions[roleKey.toLowerCase()];

        // If no permissions defined for this role, or empty
        if (!permissions || permissions.length === 0) {
            // Fallback or unauthorized page
            // navigate('/403'); 
            return;
        }

        // Admin or wildcard access
        if (permissions.includes('*')) {
            // Admin goes to dashboard by default, or we can leave it as is 
            // if the original index routed to dashboard.
            // But since we are replacing the index route, we MUST navigate.
            navigate('/dashboard', { replace: true });
            return;
        }

        // Helper to find href by title in sidelinks
        const findHrefByTitle = (title: string, links: SideLink[]): string | undefined => {
            for (const link of links) {
                if (link.title === title) {
                    return link.href;
                }
                if (link.sub) {
                    const subMatch = findHrefByTitle(title, link.sub);
                    if (subMatch) return subMatch;
                }
            }
            return undefined;
        };

        // Find the first permission that maps to a valid route
        let targetRoute = '';

        // Explicit check: If role is user, prefer Monitoreo (though it's first implicitly)
        // The requirement: "si el role es user redireccionar a Monitoreo o directo al primer elemento"
        // We'll iterate permissions in order.

        for (const permissionTitle of permissions) {
            const route = findHrefByTitle(permissionTitle, sidelinks);
            if (route) {
                targetRoute = route;
                break;
            }
        }

        if (targetRoute) {
            navigate(targetRoute, { replace: true });
        } else {
            // No valid route found for permissions
            console.warn('No valid route found for user permissions');
            // maybe stay here or go to 404? 
            // If we don't navigate, we render null which is a blank page.
        }

    }, [user, navigate]);

    return <div className="p-4 flex justify-center">Redirecting...</div>;
}
