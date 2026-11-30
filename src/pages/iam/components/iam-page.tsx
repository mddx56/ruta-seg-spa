import type { ReactNode } from "react";
import { motion } from "motion/react";

import { Layout, LayoutBody } from "@/components/custom/layout";
import { AppHeader } from "@/components/app-header";

type Props = {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function IamPage({ title, description, actions, children }: Props) {
  return (
    <Layout>
      <AppHeader />
      <LayoutBody className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <div>
            <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </motion.div>
        {children}
      </LayoutBody>
    </Layout>
  );
}

export function Spinner() {
  return (
    <div className="flex h-48 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
    </div>
  );
}
