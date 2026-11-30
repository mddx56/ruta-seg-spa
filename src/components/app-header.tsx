import type { ReactNode } from "react";

import { PageBreadcrumbs } from "@/components/data-view/page-breadcrumbs";
import { LayoutHeader } from "@/components/custom/layout";
import ThemeSwitch from "@/components/theme-switch";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import topNav from "@/data/top-nav";

interface AppHeaderProps {
    className?: string;
    /** Contenido propio de la página junto a las migas de pan. */
    leading?: ReactNode;
    /** Acciones propias de la página, antes del menú rápido, el tema y el perfil. */
    actions?: ReactNode;
}

/** Barra superior de todas las páginas: las migas de pan a la izquierda; tema y perfil a la derecha. */
export function AppHeader({ className, leading, actions }: AppHeaderProps) {
    return (
        <LayoutHeader className={className}>
            <PageBreadcrumbs />
            {leading}
            <div className="ml-auto flex items-center space-x-4">
                {actions}
                <TopNav links={topNav} />
                <ThemeSwitch />
                <UserNav />
            </div>
        </LayoutHeader>
    );
}
