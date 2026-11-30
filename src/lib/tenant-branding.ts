export interface TenantBrand {
  title: string;
  icon: string;
  logo: string;
  particleColors: [string, string];
}

export const DEFAULT_TITLE = 'Ruta Segura Scz';
export const DEFAULT_ICON = '/icon.ico';
export const DEFAULT_LOGO = '/logort.png';
export const DEFAULT_APP_NAME = 'Ruta Segura';
export const DEFAULT_PARTICLE_COLORS: [string, string] = ['#5b21b6', '#84cc16'];

const TENANT_BRANDS: Record<string, TenantBrand> = {
  vian: {
    title: 'VIAN GPS',
    icon: '/tenants/vian/icon.svg',
    logo: '/tenants/vian/logo.png',
    particleColors: ['#18181b', '#dc2626'],
  },
};

export function getTenantBrand(slug?: string | null): TenantBrand | null {
  return slug ? TENANT_BRANDS[slug.toLowerCase()] ?? null : null;
}

export function applyTenantBranding(slug?: string | null, appName?: string) {
  const brand = getTenantBrand(slug);
  const root = document.documentElement;

  if (brand) root.dataset.tenant = slug!.toLowerCase();
  else delete root.dataset.tenant;

  document.title = brand?.title ?? appName ?? DEFAULT_TITLE;

  const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (iconLink) {
    iconLink.href = brand?.icon ?? DEFAULT_ICON;
    iconLink.type = brand ? 'image/svg+xml' : 'image/x-icon';
  }
}
