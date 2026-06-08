import { useEffect, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { Modal } from '@/components/custom/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RefreshCw } from 'lucide-react'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { User } from '@/types/schemas'

const schema = z.object({
  new_password: z.string().min(4, 'Mínimo 4 caracteres'),
})

type FormValues = z.infer<typeof schema>

export function AdminResetPasswordModal({
  isOpen,
  onClose,
  user,
  onConfirm,
  loading,
}: {
  isOpen: boolean
  onClose: () => void
  user: User | null
  onConfirm: (payload: { new_password: string }) => Promise<void> | void
  loading: boolean
}) {
  const [isMounted, setIsMounted] = useState(false)

  const generateRandomPassword = () => {
    return Math.floor(1000 + Math.random() * 9000).toString()
  }

  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as any,
    defaultValues: { new_password: generateRandomPassword() },
  })

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isOpen) {
      form.reset({ new_password: generateRandomPassword() })
    }
  }, [isOpen, form])

  if (!isMounted) return null

  return (
    <Modal
      title="Resetear contraseña"
      description={
        user
          ? `Ingresa una nueva contraseña para ${user.name}.`
          : 'Ingresa una nueva contraseña.'
      }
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
            name="new_password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nueva contraseña</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Mínimo 4 caracteres"
                      disabled={loading}
                      {...field}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                      onClick={() => form.setValue("new_password", generateRandomPassword())}
                      disabled={loading}
                      title="Generar nueva contraseña"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              Guardar
            </Button>
          </div>
        </form>
      </Form>
    </Modal>
  )
}

