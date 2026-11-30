import { FormDialog } from '@/components/custom/form-dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Device, DeviceFormValues, deviceSchema } from '@/types/schemas'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { deviceService } from '@/services/device-service'
import { toast } from 'react-hot-toast'
import { getErrorMessage } from '@/lib/api-error'

const FORM_ID = 'device-form'

interface DeviceModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    initialData?: Device | null
    onSuccess: () => void
}

export function DeviceModal({
    open,
    onOpenChange,
    initialData,
    onSuccess,
}: DeviceModalProps) {
    const [loading, setLoading] = useState(false)

    const form = useForm<DeviceFormValues>({
        resolver: zodResolver(deviceSchema),
        mode: "onChange",
        defaultValues: {
            imei: '',
            model: '',
            protocol: '',
            sim_phone_number: '',
            cod_sim: '',
            sim_provider: '',
            apn_conf: '',
            firmware_version: '',
            remote_ip: '',
        },
    })

    useEffect(() => {
        if (initialData) {
            form.reset({
                imei: initialData.imei,
                model: initialData.model,
                protocol: initialData.protocol || '',
                sim_phone_number: initialData.sim_phone_number || '',
                cod_sim: initialData.cod_sim || '',
                sim_provider: initialData.sim_provider || '',
                apn_conf: initialData.apn_conf || '',
                firmware_version: initialData.firmware_version || '',
                remote_ip: initialData.remote_ip || '',
            })
        } else {
            form.reset({
                imei: '',
                model: '',
                protocol: '',
                sim_phone_number: '',
                cod_sim: '',
                sim_provider: '',
                apn_conf: '',
                firmware_version: '',
                remote_ip: '',
            })
        }
    }, [initialData, form, open])

    const onSubmit = async (data: DeviceFormValues) => {
        try {
            setLoading(true)
            if (initialData) {
                await deviceService.updateDevice(initialData.imei, data)
                toast.success('Dispositivo actualizado correctamente')
            } else {
                await deviceService.createDevice(data)
                toast.success('Dispositivo creado correctamente')
            }
            onSuccess()
            onOpenChange(false)
        } catch (error) {
            toast.error(getErrorMessage(error, 'Algo salió mal'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <FormDialog
            title={initialData ? 'Editar Dispositivo' : 'Crear Dispositivo'}
            description={initialData ? 'Edita los detalles del dispositivo aquí.' : 'Agrega un nuevo dispositivo aquí.'}
            isOpen={open}
            onClose={() => onOpenChange(false)}
            size="md"
            formId={FORM_ID}
            loading={loading}
            submitLabel={initialData ? 'Guardar cambios' : 'Crear dispositivo'}
        >
            <Form {...form}>
                <form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name='imei'
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>IMEI</FormLabel>
                                <FormControl>
                                    <Input
                                        disabled={loading || !!initialData}
                                        placeholder='IMEI del dispositivo'
                                        {...field}
                                        maxLength={20}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '');
                                            field.onChange(value);
                                        }}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name='sim_phone_number'
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Número SIM <span className="text-muted-foreground font-normal">(Opcional)</span></FormLabel>
                                <FormControl>
                                    <Input
                                        disabled={loading}
                                        placeholder='70000000'
                                        {...field}
                                        maxLength={8}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '');
                                            field.onChange(value);
                                        }}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name='cod_sim'
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Cód. SIM</FormLabel>
                                <FormControl>
                                    <Input
                                        disabled={loading}
                                        placeholder='Código de barras SIM'
                                        {...field}
                                        maxLength={30}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '');
                                            field.onChange(value);
                                        }}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name='sim_provider'
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Proveedor SIM</FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                    disabled={loading}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccione un proveedor" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="Entel">Entel</SelectItem>
                                        <SelectItem value="Tigo">Tigo</SelectItem>
                                        <SelectItem value="Viva">Viva</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                </div>
                </form>
            </Form>
        </FormDialog>
    )
}
