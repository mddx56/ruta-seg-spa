import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

import { VehicleTypeIcon } from "@/components/common/vehicle-type-icon";
import { FormDialog } from "@/components/custom/form-dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { applyFieldError, getErrorMessage } from "@/lib/api-error";
import { DEFAULT_VEHICLE_TYPE_COLOR, VEHICLE_TYPE_ICONS } from "@/lib/vehicle-type-icons";
import { typeVehicleSchema, VEHICLE_TYPE_FORM_DEFAULTS, type TypeVehicle, type TypeVehicleFormValues } from "@/types/schemas";

const FORM_ID = "vehicle-type-form";
const NO_ICON = "none";
const SERVER_FIELDS = [
    { name: "name" as const, pattern: /nombre|existe|duplicad/i },
    { name: "color" as const, pattern: /color/i },
    { name: "icon_mobile" as const, pattern: /icono/i },
];

interface VehicleTypeFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (values: TypeVehicleFormValues) => Promise<unknown>;
    loading: boolean;
    vehicleType?: TypeVehicle;
}

function valuesOf(vehicleType?: TypeVehicle): TypeVehicleFormValues {
    if (!vehicleType) return VEHICLE_TYPE_FORM_DEFAULTS;
    return {
        name: vehicleType.name,
        color: vehicleType.color || DEFAULT_VEHICLE_TYPE_COLOR,
        icon_web: vehicleType.icon_web ?? "",
        icon_mobile: vehicleType.icon_mobile ?? "",
    };
}

export function VehicleTypeFormDialog({ isOpen, onClose, onConfirm, loading, vehicleType }: VehicleTypeFormDialogProps) {
    const form = useForm<TypeVehicleFormValues>({ resolver: zodResolver(typeVehicleSchema), defaultValues: VEHICLE_TYPE_FORM_DEFAULTS });
    const [color, iconWeb] = form.watch(["color", "icon_web"]);

    useEffect(() => {
        if (isOpen) form.reset(valuesOf(vehicleType));
    }, [isOpen, vehicleType, form]);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            if (!applyFieldError(form.setError, error, SERVER_FIELDS)) toast.error(getErrorMessage(error));
        }
    });

    return (
        <FormDialog
            title={vehicleType ? "Editar tipo de vehículo" : "Agregar tipo de vehículo"}
            description={vehicleType ? "Actualiza el nombre, el color y los iconos del tipo." : "Registra un tipo de vehículo nuevo."}
            isOpen={isOpen}
            onClose={onClose}
            formId={FORM_ID}
            loading={loading}
            submitLabel={vehicleType ? "Guardar cambios" : "Crear tipo"}
        >
            <Form {...form}>
                <form id={FORM_ID} onSubmit={submit} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Ej. Automóvil" maxLength={20} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="color"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Color</FormLabel>
                                <div className="flex items-center gap-3">
                                    <VehicleTypeIcon name={iconWeb} code={vehicleType?.code} color={color} className="size-10" />
                                    <FormControl>
                                        <input
                                            type="color"
                                            disabled={loading}
                                            aria-label="Elegir color"
                                            className="h-10 w-12 cursor-pointer rounded-md border bg-transparent p-1"
                                            value={/^#[0-9A-Fa-f]{6}$/.test(field.value) ? field.value : DEFAULT_VEHICLE_TYPE_COLOR}
                                            onChange={(event) => field.onChange(event.target.value.toUpperCase())}
                                        />
                                    </FormControl>
                                    <Input
                                        disabled={loading}
                                        placeholder="#RRGGBB"
                                        maxLength={7}
                                        className="w-32 font-mono uppercase"
                                        value={field.value}
                                        onChange={(event) => field.onChange(event.target.value)}
                                    />
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="icon_web"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Icono web</FormLabel>
                                <Select
                                    disabled={loading}
                                    value={field.value || NO_ICON}
                                    onValueChange={(value) => field.onChange(value === NO_ICON ? "" : value)}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Sin icono" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value={NO_ICON}>Sin icono (usa el del código)</SelectItem>
                                        {Object.entries(VEHICLE_TYPE_ICONS).map(([name, option]) => (
                                            <SelectItem key={name} value={name}>
                                                <span className="flex items-center gap-2">
                                                    <option.icon className="size-4" />
                                                    {option.label}
                                                </span>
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
                        name="icon_mobile"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Icono móvil</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Ej. directions_bus" maxLength={64} {...field} />
                                </FormControl>
                                <FormDescription>Nombre que usa la app móvil; la web no lo interpreta.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </form>
            </Form>
        </FormDialog>
    );
}
