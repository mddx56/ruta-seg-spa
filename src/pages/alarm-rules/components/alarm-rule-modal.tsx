import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { FormDialog } from "@/components/custom/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlarmRuleFormValues } from "@/types/alarm-rules";
import { getAlarmTypes } from "@/services/alarm-type-service";
import { useAuthStore } from "@/stores/auth-store";

const FORM_ID = "alarm-rule-form";

interface AlarmRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: AlarmRuleFormValues) => void;
  loading: boolean;
}

export function AlarmRuleModal({
  isOpen,
  onClose,
  onConfirm,
  loading,
}: AlarmRuleModalProps) {
  const { register, handleSubmit, reset } = useForm<AlarmRuleFormValues>();
  const user = useAuthStore((state) => state.user);

  const { data: alarmTypes } = useQuery({
    queryKey: ["alarmTypes"],
    queryFn: getAlarmTypes,
  });

  const onSubmit = (data: AlarmRuleFormValues) => {
    if (data.speed_limit) data.speed_limit = parseFloat(String(data.speed_limit));
    data.is_active = true;
    data.created_by_id = user?.id || "00000000-0000-0000-0000-000000000000";

    if (!data.device_imeis || data.device_imeis.length === 0) delete data.device_imeis;
    if (!data.geofence_id) delete data.geofence_id;

    onConfirm(data);
    reset();
  };

  return (
    <FormDialog
      title="Crear Regla de Alarma"
      description="Define el nombre, el tipo y el límite de velocidad de la regla."
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      formId={FORM_ID}
      loading={loading}
      submitLabel="Guardar"
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label>Nombre de la Regla</Label>
          <Input {...register("name", { required: true })} placeholder="Ej: Límite Múltiple Norte" />
        </div>

        <div className="space-y-2 flex flex-col">
          <Label>Tipo de Alarma</Label>
          <select {...register("alarm_type_id", { required: true })} className="p-2 border rounded-md">
            <option value="">Seleccione un tipo...</option>
            {alarmTypes?.data?.map((at) => (
              <option key={at.id} value={at.id}>{at.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label>Límite de Velocidad (Opcional)</Label>
          <Input type="number" {...register("speed_limit")} placeholder="Ej: 90" />
        </div>

        <p className="text-sm text-muted-foreground">
          Nota: La asignación de Geocercas, Dispositivos y Horarios se pueden configurar más adelante desde la edición avanzada.
        </p>
      </form>
    </FormDialog>
  );
}
