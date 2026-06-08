import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlarmTypeFormValues } from "@/types/alarm-types";

interface AlarmTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: AlarmTypeFormValues) => void;
  loading: boolean;
}

export function AlarmTypeModal({
  isOpen,
  onClose,
  onConfirm,
  loading,
}: AlarmTypeModalProps) {
  const { register, handleSubmit, reset } = useForm<AlarmTypeFormValues>();

  const onSubmit = (data: AlarmTypeFormValues) => {
    onConfirm(data);
    reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear Tipo de Alarma</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Código (Ej: SPEEDING)</Label>
            <Input {...register("code", { required: true })} placeholder="Código" />
          </div>
          <div className="space-y-2">
            <Label>Nombre</Label>
            <Input {...register("name", { required: true })} placeholder="Nombre" />
          </div>
          <div className="space-y-2">
            <Label>Descripción</Label>
            <Input {...register("description")} placeholder="Descripción opcional" />
          </div>
          <div className="space-y-2 flex flex-col">
            <Label>Severidad</Label>
            <select {...register("severity")} className="p-2 border rounded-md" defaultValue="WARNING">
              <option value="INFO">INFO</option>
              <option value="WARNING">WARNING</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={onClose} type="button">Cancelar</Button>
            <Button type="submit" disabled={loading}>Guardar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
