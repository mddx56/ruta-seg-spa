import { motion } from 'motion/react';
import { Layout, LayoutBody, LayoutHeader } from '@/components/custom/layout';
import { TopNav } from '@/components/top-nav';
import { UserNav } from '@/components/user-nav';
import ThemeSwitch from '@/components/theme-switch';
import topNav from '@/data/top-nav';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '@/stores/auth-store';
import { isSuperAdminRole } from '@/lib/roles';
import { InboxTab } from './components/inbox-tab';
import { PreferencesTab } from './components/preferences-tab';
import { TypesTab } from './components/types-tab';

export default function NotificationsPage() {
  const role = useAuthStore((state) => state.user?.role);
  const canManageTypes = isSuperAdminRole(role);

  return (
    <Layout>
      <LayoutHeader>
        <TopNav links={topNav} />
        <div className="ml-auto flex items-center space-x-4">
          <ThemeSwitch />
          <UserNav />
        </div>
      </LayoutHeader>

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
