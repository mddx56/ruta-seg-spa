import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Plus } from "lucide-react";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { Button } from "@/components/ui/button";
import { getAlarmTypes, createAlarmType } from "@/services/alarm-type-service";
import { AlarmTypeFormValues } from "@/types/alarm-types";
import { DataTable } from "../vehicles/makes/components/data-table";
import { columns } from "./components/columns";
import { AlarmTypeModal } from "./components/alarm-type-modal";
import { toast } from "react-hot-toast";

export default function AlarmTypesPage() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["alarmTypes"],
    queryFn: getAlarmTypes,
  });

  const createMutation = useMutation({
    mutationFn: (data: AlarmTypeFormValues) => createAlarmType(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alarmTypes"] });
      setOpen(false);
      toast.success("Tipo de alarma creado correctamente.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Algo salió mal.");
    },
  });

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
          <h2 className="text-3xl font-bold tracking-tight">Tipos de Alarma</h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Agregar
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="h-full flex-1 flex-col space-y-8 md:flex"
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <DataTable
              columns={columns()}
              data={data?.data || []}
            />
          )}
        </motion.div>

        <AlarmTypeModal
          isOpen={open}
          onClose={() => setOpen(false)}
          onConfirm={(data) => createMutation.mutate(data)}
          loading={createMutation.isPending}
        />
      </LayoutBody>
    </Layout>
  );
}
