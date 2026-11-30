import { motion } from "motion/react";
import type { ReactNode } from "react";

import { AppHeader } from "@/components/app-header";
import { Layout, LayoutBody } from "@/components/custom/layout";

interface DataPageProps {
    title: string;
    description: string;
    /** Acciones a la derecha del título (por ejemplo, el cambio de vista). */
    actions?: ReactNode;
    children: ReactNode;
}

/** Página de listados: ocupa todo el alto y el ancho, y deja que la tabla haga el scroll por dentro. */
export function DataPage({ title, description, actions, children }: DataPageProps) {
    return (
        <Layout fixedHeight>
            <AppHeader />

            <LayoutBody className="flex flex-col gap-3 overflow-y-auto px-4 py-4 md:px-6">
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-wrap items-center justify-between gap-3"
                >
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
                        <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                    {actions}
                </motion.div>
                {children}
            </LayoutBody>
        </Layout>
    );
}
