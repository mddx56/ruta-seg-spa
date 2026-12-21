import { sidelinks, type NavLink, type SideLink } from '@/data/sidelinks';
import { hasPermission } from '@/lib/permissions';
import type { Access } from '@/types/access';

const PLACEHOLDER_HREF = '/#';

const isAllowed = (access: Access | null, link: NavLink): boolean => {
  if (link.permission && !hasPermission(access, link.permission)) return false;
  if (link.hideWhenPermission && hasPermission(access, link.hideWhenPermission)) return false;
  return true;
};

/** Enlaces del menú que el rol puede ver. Un grupo sin ningún subenlace permitido desaparece. */
export function visibleLinks(access: Access | null, links: SideLink[] = sidelinks): SideLink[] {
  return links.flatMap((link) => {
    if (!link.sub) return isAllowed(access, link) ? [link] : [];
    if (link.hideWhenPermission && hasPermission(access, link.hideWhenPermission)) return [];
    const sub = link.sub.filter((item) => isAllowed(access, item));
    return sub.length > 0 ? [{ ...link, sub }] : [];
  });
}

const leaves = (links: SideLink[]): NavLink[] =>
  links.flatMap((link) => link.sub ?? [link]).filter((leaf) => leaf.href !== PLACEHOLDER_HREF);

const matchesPath = (pathname: string, href: string): boolean => pathname === href || pathname.startsWith(`${href}/`);

/** Una ruta que ningún enlace gobierna (perfil, errores) es libre; si la gobierna alguno, basta con poder ver uno. */
export function isRouteAllowed(access: Access | null, pathname: string, links: SideLink[] = sidelinks): boolean {
  const governing = leaves(links).filter((leaf) => matchesPath(pathname, leaf.href));
  return governing.length === 0 || governing.some((leaf) => isAllowed(access, leaf));
}

export function firstAllowedRoute(access: Access | null, links: SideLink[] = sidelinks): string | undefined {
  return leaves(visibleLinks(access, links))[0]?.href;
}
