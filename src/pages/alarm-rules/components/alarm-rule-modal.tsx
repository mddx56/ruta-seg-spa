import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlarmRuleFormValues } from "@/types/alarm-rules";
import { getAlarmTypes } from "@/services/alarm-type-service";
import { useAuthStore } from "@/stores/auth-store";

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
  const user = useAuthStore((state: any) => state.user);

  // Obtener los tipos de alarma para el dropdown
  const { data: alarmTypes } = useQuery({
    queryKey: ["alarmTypes"],
    queryFn: getAlarmTypes,
  });

  const onSubmit = (data: AlarmRuleFormValues) => {
    // castear a float
    if (data.speed_limit) data.speed_limit = parseFloat(data.speed_limit as any);
    data.is_active = true; // Por defecto activo
    data.created_by_id = user?.id || "00000000-0000-0000-0000-000000000000"; // fallback

    // Si están vacíos, no enviarlos
    if (!data.device_imeis || data.device_imeis.length === 0) delete data.device_imeis;
    if (!data.geofence_id) delete data.geofence_id;

    onConfirm(data);
    reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear Regla de Alarma</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

          <div className="space-y-2 flex flex-col text-sm text-gray-500">
            <p>Nota: La asignación de Geocercas, Dispositivos y Horarios se pueden configurar más adelante desde la edición avanzada.</p>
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
