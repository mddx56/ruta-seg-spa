import { PageBreadcrumbs } from "@/components/data-view/page-breadcrumbs";
import { LayoutHeader } from "@/components/custom/layout";
import ThemeSwitch from "@/components/theme-switch";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import topNav from "@/data/top-nav";

/** Barra superior de todas las páginas: las migas de pan a la izquierda; tema y perfil a la derecha. */
export function AppHeader() {
    return (
        <LayoutHeader>
            <PageBreadcrumbs />
            <div className="ml-auto flex items-center space-x-4">
                <TopNav links={topNav} />
                <ThemeSwitch />
                <UserNav />
            </div>
        </LayoutHeader>
    );
}
