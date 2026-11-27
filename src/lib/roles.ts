export const ROLE_SUPER_ADMIN = 'super_admin';
export const ROLE_ADMIN = 'admin';
export const ROLE_INSTALLER = 'installer';

// super_admin administra la plataforma y además tiene todo lo de admin dentro de cada tenant.
export function isAdminRole(role?: string | null): boolean {
  return role === ROLE_ADMIN || role === ROLE_SUPER_ADMIN;
}

export function isSuperAdminRole(role?: string | null): boolean {
  return role === ROLE_SUPER_ADMIN;
}
