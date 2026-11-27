import { useQuery } from '@tanstack/react-query';
import { getPublicTenant } from '@/services/tenant-service';
import { getTenantSlug } from '@/lib/tenant';

export const PUBLIC_TENANT_QUERY_KEY = 'public-tenant';

// Branding y reglas del tenant del request; no requiere sesión y cambia muy poco.
export function usePublicTenant() {
  return useQuery({
    queryKey: [PUBLIC_TENANT_QUERY_KEY, getTenantSlug()],
    queryFn: getPublicTenant,
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}
