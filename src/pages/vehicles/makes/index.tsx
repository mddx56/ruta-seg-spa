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
import {
  getMakes,
  createMake,
  updateMake,
  deleteMake,
} from "@/services/make-service";
import { Make, MakeFormValues } from "@/types/makes";
import { DataTable } from "./components/data-table";
import { columns } from "./components/columns";
import { MakeModal } from "./components/make-modal";
import { AlertModal } from "@/components/custom/alert-modal";
import { toast } from "react-hot-toast";

export default function MakesPage() {
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedMake, setSelectedMake] = useState<Make | null>(null);


  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["makes"],
    queryFn: getMakes,
  });

  const createMutation = useMutation({
    mutationFn: (data: MakeFormValues) => createMake(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["makes"] });
      setOpen(false);
      toast.success("Marca creada correctamente.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Algo salió mal.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: MakeFormValues }) =>
      updateMake(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["makes"] });
      setOpen(false);
      setSelectedMake(null);
      toast.success("Marca actualizada correctamente.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Algo salió mal.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteMake(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["makes"] });
      setDeleteOpen(false);
      setSelectedMake(null);
      toast.success("Marca eliminada correctamente.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Algo salió mal.");
    },
  });

  const onEdit = (make: Make) => {
    setSelectedMake(make);
    setOpen(true);
  };

  const onDelete = (make: Make) => {
    setSelectedMake(make);
    setDeleteOpen(true);
  };

  const onSubmit = (data: MakeFormValues) => {
    if (selectedMake) {
      updateMutation.mutate({ id: selectedMake.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const onDeleteConfirm = () => {
    if (selectedMake) {
      deleteMutation.mutate(selectedMake.id);
    }
  };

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
          <h2 className="text-3xl font-bold tracking-tight">Marcas</h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => { setSelectedMake(null); setOpen(true); }}>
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
              columns={columns(onEdit, onDelete)}
              data={data?.data || []}
            />
          )}
        </motion.div>

        <MakeModal
          isOpen={open}
          onClose={() => {
            setOpen(false);
            setSelectedMake(null);
          }}
          onConfirm={onSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
          initialData={selectedMake}
        />

        <AlertModal
          isOpen={deleteOpen}
          onClose={() => {
            setDeleteOpen(false);
            setSelectedMake(null);
          }}
          onConfirm={onDeleteConfirm}
          loading={deleteMutation.isPending}
        />
      </LayoutBody>
    </Layout>
  );
}
