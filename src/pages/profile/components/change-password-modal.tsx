import { useEffect, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { Modal } from '@/components/custom/modal'
import { Button } from '@/components/custom/button'
import { PasswordInput } from '@/components/custom/password-input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

const schema = z.object({
  current_password: z
    .string()
    .min(4, 'Mínimo 4 caracteres')
    .max(10, 'Máximo 10 caracteres'),
  new_password: z
    .string()
    .min(4, 'Mínimo 4 caracteres')
    .max(10, 'Máximo 10 caracteres'),
})

export type ChangePasswordPayload = z.infer<typeof schema>

export function ChangePasswordModal({
  isOpen,
  onClose,
  loading,
  onConfirm,
}: {
  isOpen: boolean
  onClose: () => void
  loading: boolean
  onConfirm: (payload: ChangePasswordPayload) => Promise<void> | void
}) {
  const [isMounted, setIsMounted] = useState(false)

  const form = useForm<ChangePasswordPayload>({
    resolver: zodResolver(schema) as any,
    defaultValues: { current_password: '', new_password: '' },
  })

  useEffect(() => setIsMounted(true), [])

  useEffect(() => {
    if (!isOpen) {
      form.reset({ current_password: '', new_password: '' })
    }
  }, [isOpen, form])

  if (!isMounted) return null

  return (
    <Modal
      title="Cambiar mi contraseña"
      description="Ingresa tu contraseña actual y la nueva."
      isOpen={isOpen}
      onClose={onClose}
      className="sm:max-w-md"
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(async (values) => {
            await onConfirm(values)
          })}
          className="space-y-4"
        >
          <FormField
            control={form.control}
            name="current_password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contraseña actual</FormLabel>
                <FormControl>
                  <PasswordInput
                    disabled={loading}
                    maxLength={10}
                    {...field}
                    onChange={(e) => field.onChange(e.target.value.slice(0, 10))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="new_password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nueva contraseña</FormLabel>
                <FormControl>
                  <PasswordInput
                    disabled={loading}
                    maxLength={10}
                    {...field}
                    onChange={(e) => field.onChange(e.target.value.slice(0, 10))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Guardar
            </Button>
          </div>
        </form>
      </Form>
    </Modal>
  )
}

