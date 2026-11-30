import { useForm } from "react-hook-form";
import { FormDialog } from "@/components/custom/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlarmTypeFormValues } from "@/types/alarm-types";

const FORM_ID = "alarm-type-form";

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
    <FormDialog
      title="Crear Tipo de Alarma"
      description="Define el código, el nombre y la severidad del tipo de alarma."
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      formId={FORM_ID}
      loading={loading}
      submitLabel="Guardar"
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
      </form>
    </FormDialog>
  );
}
