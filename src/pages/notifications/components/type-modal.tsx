import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from '@/components/custom/modal';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  LEVEL_LABELS,
  notificationTypeSchema,
  type NotificationLevel,
  type NotificationType,
  type NotificationTypeFormValues,
  type NotificationTypePayload,
} from '@/types/notifications';

interface TypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: NotificationTypePayload) => void;
  loading: boolean;
  initialData: NotificationType | null;
}

const emptyValues: NotificationTypeFormValues = {
  code: '',
  name: '',
  description: '',
  level: 'info',
  default_enabled: true,
  mandatory: false,
};

export function TypeModal({ isOpen, onClose, onConfirm, loading, initialData }: TypeModalProps) {
  const isEdit = !!initialData;
  const form = useForm<NotificationTypeFormValues>({
    resolver: zodResolver(notificationTypeSchema) as any,
    defaultValues: emptyValues,
  });

  useEffect(() => {
    form.reset(
      initialData
        ? {
            code: initialData.code,
            name: initialData.name,
            description: initialData.description ?? '',
            level: initialData.level,
            default_enabled: initialData.default_enabled,
            mandatory: initialData.mandatory,
          }
        : emptyValues
    );
  }, [initialData, form, isOpen]);

  const onSubmit = (values: NotificationTypeFormValues) =>
    onConfirm({
      code: isEdit ? undefined : values.code,
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      level: values.level,
      default_enabled: values.default_enabled,
      mandatory: values.mandatory,
    });

  return (
    <Modal
      title={isEdit ? 'Editar tipo de notificación' : 'Nuevo tipo de notificación'}
      description={isEdit ? `Código: ${initialData?.code}` : 'El código es lo que usa el sistema para emitir el aviso.'}
      isOpen={isOpen}
      onClose={onClose}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Código</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="LOW_BATTERY" disabled={loading || isEdit} onChange={(event) => field.onChange(event.target.value.toUpperCase())} />
                </FormControl>
                {isEdit && <FormDescription>No se puede cambiar: el código que emite el aviso lo referencia.</FormDescription>}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Batería interna baja" disabled={loading} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={2} disabled={loading} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="level"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nivel</FormLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={loading}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(Object.keys(LEVEL_LABELS) as NotificationLevel[]).map((key) => (
                      <SelectItem key={key} value={key}>
                        {LEVEL_LABELS[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="default_enabled"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between gap-4 rounded-md border p-3">
                <div className="space-y-0.5">
                  <FormLabel>Activa por defecto</FormLabel>
                  <FormDescription>Para quien nunca cambió sus preferencias.</FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} disabled={loading} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="mandatory"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between gap-4 rounded-md border p-3">
                <div className="space-y-0.5">
                  <FormLabel>Obligatoria</FormLabel>
                  <FormDescription>Nadie puede desactivarla en sus preferencias.</FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} disabled={loading} />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="flex w-full items-center justify-end space-x-2 pt-4">
            <Button disabled={loading} variant="outline" onClick={onClose} type="button">
              Cancelar
            </Button>
            <Button disabled={loading} type="submit">
              {isEdit ? 'Guardar cambios' : 'Crear'}
            </Button>
          </div>
        </form>
      </Form>
    </Modal>
  );
}
