import { motion } from 'motion/react';
import { Layout, LayoutBody } from '@/components/custom/layout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '@/stores/auth-store';
import { isSuperAdminRole } from '@/lib/roles';
import { InboxTab } from './components/inbox-tab';
import { PreferencesTab } from './components/preferences-tab';
import { TypesTab } from './components/types-tab';
import { AppHeader } from "@/components/app-header";

export default function NotificationsPage() {
  const role = useAuthStore((state) => state.user?.role);
  const canManageTypes = isSuperAdminRole(role);

  return (
    <Layout>
      <AppHeader />

      <LayoutBody className="space-y-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h2 className="text-3xl font-bold tracking-tight">Notificaciones</h2>
        </motion.div>

        <Tabs defaultValue="inbox" className="space-y-4">
          <TabsList>
            <TabsTrigger value="inbox">Bandeja</TabsTrigger>
            <TabsTrigger value="preferences">Preferencias</TabsTrigger>
            {canManageTypes && <TabsTrigger value="types">Tipos</TabsTrigger>}
          </TabsList>

          <TabsContent value="inbox">
            <InboxTab />
          </TabsContent>
          <TabsContent value="preferences">
            <PreferencesTab />
          </TabsContent>
          {canManageTypes && (
            <TabsContent value="types">
              <TypesTab />
            </TabsContent>
          )}
        </Tabs>
      </LayoutBody>
    </Layout>
  );
}
