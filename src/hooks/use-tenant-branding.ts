import { useEffect } from 'react';
import { usePublicTenant } from '@/hooks/use-public-tenant';
import {
  DEFAULT_APP_NAME,
  DEFAULT_LOGO,
  DEFAULT_PARTICLE_COLORS,
  applyTenantBranding,
  getTenantBrand,
} from '@/lib/tenant-branding';

/** Nombre, logo y colores de la empresa: lo propio del SPA si existe y, si no, lo que trae la API en `settings.branding`. */
export function useTenantBrand() {
  const { data: publicTenant } = usePublicTenant();
  const staticBrand = getTenantBrand(publicTenant?.slug);
  const branding = publicTenant?.settings?.branding;

  return {
    slug: publicTenant?.slug,
    appName: staticBrand?.title || branding?.app_name || publicTenant?.name || DEFAULT_APP_NAME,
    logo: branding?.logo_url || staticBrand?.logo || DEFAULT_LOGO,
    particleColors: staticBrand?.particleColors ?? DEFAULT_PARTICLE_COLORS,
    customized: !!publicTenant?.slug && (!!staticBrand || !!branding?.app_name),
  };
}

export function useTenantBranding() {
  const brand = useTenantBrand();

  useEffect(() => {
    applyTenantBranding(brand.slug, brand.customized ? brand.appName : undefined);
  }, [brand.slug, brand.appName, brand.customized]);

  return brand;
}
