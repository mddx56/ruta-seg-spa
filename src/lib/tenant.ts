import { getEnvVariables } from '@/lib/get-env';

const TENANT_KEY = 'tenant_slug';
const TENANT_OVERRIDE_KEY = 'tenant_override';

export const TENANT_HEADER = 'X-Tenant';
export const TENANT_QUERY = 'tenant';

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Sin storage (modo privado): el tenant se resuelve por dominio en la API.
  }
}

// Un deploy compartido entre empresas se abre con ?tenant=<slug>; se recuerda para las visitas siguientes.
export function captureTenantFromUrl() {
  const slug = new URLSearchParams(window.location.search).get(TENANT_QUERY)?.trim().toLowerCase();
  if (slug) writeStorage(TENANT_KEY, slug);
}

// Sin slug, la API resuelve por el dominio del Origin o cae en el tenant por defecto.
export function getTenantSlug(): string | null {
  return (
    readStorage(TENANT_OVERRIDE_KEY) ||
    readStorage(TENANT_KEY) ||
    getEnvVariables().VITE_TENANT_SLUG ||
    null
  );
}

export function getTenantOverride(): string | null {
  return readStorage(TENANT_OVERRIDE_KEY);
}

// Solo super_admin: la API acepta su token en cualquier tenant indicado por X-Tenant.
export function setTenantOverride(slug: string | null) {
  writeStorage(TENANT_OVERRIDE_KEY, slug);
}

export function appendTenantQuery(url: string): string {
  const slug = getTenantSlug();
  if (!slug) return url;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}${TENANT_QUERY}=${encodeURIComponent(slug)}`;
}

export function tenantHeaders(): Record<string, string> {
  const slug = getTenantSlug();
  return slug ? { [TENANT_HEADER]: slug } : {};
}
