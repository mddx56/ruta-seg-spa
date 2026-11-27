import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LevelBadge } from '@/components/notification-item';
import {
  createNotificationType,
  getNotificationTypes,
  toggleNotificationTypeStatus,
  updateNotificationType,
} from '@/services/notification-center-service';
import type { NotificationType, NotificationTypePayload } from '@/types/notifications';
import { TypeModal } from './type-modal';

const TYPES_KEY = ['notification-center', 'types'];

// Catálogo global: lo que se cambie aquí afecta a todas las empresas.
export function TypesTab() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<NotificationType | null>(null);
  const queryClient = useQueryClient();

  const { data: types = [], isLoading } = useQuery({
    queryKey: [...TYPES_KEY, 'all'],
    queryFn: () => getNotificationTypes(true),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['notification-center'] });
  };
  const onError = (error: Error) => toast.error(error.message || 'Algo salió mal.');

  const closeModal = () => {
    setOpen(false);
    setSelected(null);
  };

  const saveMutation = useMutation({
    mutationFn: (payload: NotificationTypePayload) =>
      selected ? updateNotificationType(selected.id, payload) : createNotificationType(payload),
    onSuccess: () => {
      refresh();
      toast.success(selected ? 'Tipo actualizado.' : 'Tipo creado.');
      closeModal();
    },
    onError,
  });

  const statusMutation = useMutation({
    mutationFn: toggleNotificationTypeStatus,
    onSuccess: refresh,
    onError,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Catálogo global de avisos. Un tipo deshabilitado deja de enviarse a todos, sin borrar el historial.
        </p>
        <Button
          onClick={() => {
            setSelected(null);
            setOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Agregar
        </Button>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tipo</TableHead>
              <TableHead>Nivel</TableHead>
              <TableHead>Por defecto</TableHead>
              <TableHead>Activo</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  Cargando...
                </TableCell>
              </TableRow>
            )}
            {types.map((type) => (
              <TableRow key={type.id}>
                <TableCell>
                  <div className="font-medium">{type.name}</div>
                  <div className="text-xs text-muted-foreground">{type.code}</div>
                </TableCell>
                <TableCell>
                  <LevelBadge level={type.level} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline">{type.default_enabled ? 'Activa' : 'Apagada'}</Badge>
                    {type.mandatory && <Badge variant="secondary">Obligatoria</Badge>}
                  </div>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={type.status}
                    disabled={statusMutation.isPending}
                    onCheckedChange={() => statusMutation.mutate(type.id)}
                    aria-label={`Habilitar ${type.name}`}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    title="Editar"
                    onClick={() => {
                      setSelected(type);
                      setOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <TypeModal
        isOpen={open}
        onClose={closeModal}
        onConfirm={(payload) => saveMutation.mutate(payload)}
        loading={saveMutation.isPending}
        initialData={selected}
      />
    </div>
  );
}
