import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import ThemeSwitch from "@/components/theme-switch";
import { TopNav } from "@/components/top-nav";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserNav } from "@/components/user-nav";
import topNav from "@/data/top-nav";
import {
  Users,
  UserCheck,
  UserX,
  Smartphone,
  CheckCircle2,
  XCircle,
  Car,
  FolderTree
} from "lucide-react";
import { dashboardService } from "@/services/dashboard-service";

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => dashboardService.getStats(),
  });

  const stats = data?.data;

  const statsCards = [
    {
      title: "Total Usuarios",
      value: stats?.total_users || 0,
      icon: Users,
      description: "Usuarios registrados",
    },
    {
      title: "Usuarios con Instalaciones",
      value: stats?.users_with_installations || 0,
      icon: UserCheck,
      description: "Usuarios activos",
    },
    {
      title: "Usuarios Suspendidos",
      value: stats?.suspended_users || 0,
      icon: UserX,
      description: "Cuentas bloqueadas",
    },
    {
      title: "Total Dispositivos",
      value: stats?.total_devices || 0,
      icon: Smartphone,
      description: "Dispositivos registrados",
    },
    {
      title: "Dispositivos Instalados",
      value: stats?.devices_with_installation || 0,
      icon: CheckCircle2,
      description: "Con instalación activa",
    },
    {
      title: "Dispositivos Sin Instalar",
      value: stats?.devices_without_installation || 0,
      icon: XCircle,
      description: "Disponibles para instalar",
    },
    {
      title: "Total Vehículos",
      value: stats?.total_vehicles || 0,
      icon: Car,
      description: "Vehículos registrados",
    },
    {
      title: "Total Grupos",
      value: stats?.total_groups || 0,
      icon: FolderTree,
      description: "Grupos creados",
    },
  ];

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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between space-y-2"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Dashboard
            </h1>
            <p className="text-muted-foreground">
              Resumen general del sistema
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <Card key={i}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                    <div className="h-4 w-4 bg-muted animate-pulse rounded" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-8 w-16 bg-muted animate-pulse rounded mb-2" />
                    <div className="h-3 w-32 bg-muted animate-pulse rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {statsCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                  >
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          {stat.title}
                        </CardTitle>
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <p className="text-xs text-muted-foreground">
                          {stat.description}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </LayoutBody>
    </Layout>
  );
}
