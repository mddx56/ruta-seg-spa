import { useEffect, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { Modal } from '@/components/custom/modal'
import { Button } from '@/components/custom/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import type { User } from '@/types/auth'

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nombre es requerido')
    .max(20, 'Máximo 20 caracteres'),
  username: z
    .string()
    .trim()
    .min(1, 'Username es requerido')
    .max(12, 'Máximo 12 caracteres')
    .regex(/^[a-zA-Z0-9]*$/, 'Solo letras y números, sin espacios ni caracteres especiales'),
  telp_number: z
    .string()
    .trim()
    .regex(/^\d{1,8}$/, 'Teléfono: solo números (máx 8)'),
  email: z.string().email('Email inválido'),
})

export type UpdateMePayload = z.infer<typeof schema>

export function UpdateMeModal({
  isOpen,
  onClose,
  user,
  loading,
  onConfirm,
}: {
  isOpen: boolean
  onClose: () => void
  user: User
  loading: boolean
  onConfirm: (payload: UpdateMePayload) => Promise<void> | void
}) {
  const [isMounted, setIsMounted] = useState(false)

  const form = useForm<UpdateMePayload>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: user.name || '',
      username: user.username || '',
      telp_number: user.telp_number || '',
      email: user.email || '',
    },
  })

  useEffect(() => setIsMounted(true), [])

  useEffect(() => {
    if (isOpen) {
      form.reset({
        name: user.name || '',
        username: user.username || '',
        telp_number: user.telp_number || '',
        email: user.email || '',
      })
    }
  }, [isOpen, user, form])

  if (!isMounted) return null

  return (
    <Modal
      title="Actualizar mis datos"
      description="Actualiza tu perfil."
      isOpen={isOpen}
      onClose={onClose}
      className="sm:max-w-xl"
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(async (values) => {
            await onConfirm(values)
          })}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="Nombre"
                      maxLength={20}
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.slice(0, 20))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de usuario</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="Username"
                      maxLength={12}
                      {...field}
                      onChange={(e) => {
                        const cleaned = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)
                        field.onChange(cleaned)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="correo@mail.com"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.trim())}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="telp_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="12345678"
                      inputMode="numeric"
                      maxLength={8}
                      {...field}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 8)
                        field.onChange(digitsOnly)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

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

