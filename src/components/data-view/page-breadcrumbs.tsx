import { Fragment } from "react";
import { Link, useLocation } from "react-router-dom";

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { sidelinks } from "@/data/sidelinks";

interface Crumb {
    title: string;
    /** Sin enlace cuando es un grupo del menú que no tiene página propia. */
    href?: string;
}

const HOME: Crumb = { title: "Inicio", href: "/dashboard" };

const EXTRA_TITLES: Record<string, string> = {
    "/profile": "Mi perfil",
    "/settings": "Configuraciones",
    "/analysis": "Análisis",
    "/notifications": "Notificaciones",
};

const isPage = (href: string) => href !== "/#";
const matches = (href: string, pathname: string) => isPage(href) && (pathname === href || pathname.startsWith(`${href}/`));

/** Las migas salen del mismo menú lateral, así nunca se desalinean con la navegación. */
function crumbsFor(pathname: string): Crumb[] {
    for (const link of sidelinks) {
        const child = link.sub?.find((sub) => matches(sub.href, pathname));
        if (child) return [HOME, { title: link.title }, { title: child.title }];
        if (!link.sub && matches(link.href, pathname)) return [HOME, { title: link.title }];
    }
    const extra = Object.entries(EXTRA_TITLES).find(([href]) => matches(href, pathname));
    return extra ? [HOME, { title: extra[1] }] : [HOME];
}

export function PageBreadcrumbs() {
    const { pathname } = useLocation();
    const crumbs = crumbsFor(pathname);
    const lastIndex = crumbs.length - 1;

    return (
        <Breadcrumb className="min-w-0">
            <BreadcrumbList>
                {crumbs.map((crumb, index) => (
                    <Fragment key={`${crumb.title}-${index}`}>
                        {index > 0 && <BreadcrumbSeparator />}
                        <BreadcrumbItem>
                            {index === lastIndex ? (
                                <BreadcrumbPage>{crumb.title}</BreadcrumbPage>
                            ) : crumb.href ? (
                                <BreadcrumbLink asChild>
                                    <Link to={crumb.href}>{crumb.title}</Link>
                                </BreadcrumbLink>
                            ) : (
                                <span>{crumb.title}</span>
                            )}
                        </BreadcrumbItem>
                    </Fragment>
                ))}
            </BreadcrumbList>
        </Breadcrumb>
    );
}
