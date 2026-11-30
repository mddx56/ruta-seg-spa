import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { toast } from "react-hot-toast";
import { FormDialog } from "@/components/custom/form-dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { applyFieldError, getErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { modelSchema, type Model, type ModelFormValues } from "@/types/models";
import { getMakes } from "@/services/make-service";
import { getVehicleTypes } from "@/services/vehicletype-service";
import { getColors, getModelColors, getSubtypes } from "@/services/catalog-service";

const NO_SUBTYPE = "none";
const SERVER_FIELDS = [{ name: "name" as const, pattern: /nombre|modelo|existe|duplic/i }];

const emptyValues: ModelFormValues = {
    name: "",
    make_id: "",
    vehicle_type_id: "",
    subtype_id: undefined,
    engine_cc: undefined,
    color_ids: [],
};

interface ModelModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: ModelFormValues) => Promise<unknown>;
    loading: boolean;
    initialData?: Model;
}

function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
    return (
        <div className="flex items-center justify-between border-b pb-2">
            <h3 className="text-sm font-semibold">{children}</h3>
            {aside}
        </div>
    );
}

export function ModelModal({ isOpen, onClose, onConfirm, loading, initialData }: ModelModalProps) {
    const { data: makesData } = useQuery({ queryKey: ["makes"], queryFn: getMakes });
    const { data: vehicleTypesData } = useQuery({ queryKey: ["vehicleTypes"], queryFn: getVehicleTypes });
    const { data: colorsData } = useQuery({ queryKey: ["colors"], queryFn: getColors });

    const form = useForm<ModelFormValues>({
        resolver: zodResolver(modelSchema),
        defaultValues: emptyValues,
    });

    const vehicleTypeId = form.watch("vehicle_type_id");
    const selectedColorIds = form.watch("color_ids") ?? [];
    const allColors = colorsData?.data ?? [];

    const { data: subtypesData } = useQuery({
        queryKey: ["subtypes", vehicleTypeId],
        queryFn: () => getSubtypes(vehicleTypeId),
        enabled: !!vehicleTypeId,
    });

    const { data: currentColors } = useQuery({
        queryKey: ["model-colors", initialData?.id],
        queryFn: () => getModelColors(initialData!.id),
        enabled: !!initialData?.id && isOpen,
    });

    useEffect(() => {
        form.reset(
            initialData
                ? {
                    name: initialData.name,
                    make_id: initialData.make.id,
                    vehicle_type_id: initialData.vehicle_type.id,
                    subtype_id: initialData.subtype?.id,
                    engine_cc: initialData.engine_cc,
                    color_ids: [],
                }
                : emptyValues,
        );
    }, [initialData, form, isOpen]);

    useEffect(() => {
        if (currentColors?.data.restricted) {
            form.setValue("color_ids", currentColors.data.colors.map((color) => color.id));
        }
    }, [currentColors, form]);

    const submit = form.handleSubmit(async (values) => {
        try {
            await onConfirm(values);
        } catch (error) {
            if (!applyFieldError(form.setError, error, SERVER_FIELDS)) toast.error(getErrorMessage(error));
        }
    });

    const toggleColor = (colorId: string, current: string[]) =>
        current.includes(colorId) ? current.filter((id) => id !== colorId) : [...current, colorId];

    return (
        <FormDialog
            title={initialData ? "Editar modelo" : "Nuevo modelo"}
            description={initialData ? "Actualiza los datos del modelo." : "Registra un modelo para usarlo al crear vehículos."}
            isOpen={isOpen}
            onClose={onClose}
            size="md"
            formId="model-form"
            loading={loading}
            submitLabel={initialData ? "Guardar cambios" : "Crear modelo"}
        >
            <Form {...form}>
                <form id="model-form" onSubmit={submit} className="space-y-6">
                    <section className="space-y-4">
                        <SectionTitle>Datos del modelo</SectionTitle>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem className="sm:col-span-2">
                                        <FormLabel>Nombre</FormLabel>
                                        <FormControl>
                                            <Input disabled={loading} placeholder="Ej. XR 190" {...field} maxLength={20} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="vehicle_type_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de vehículo</FormLabel>
                                        <Select
                                            disabled={loading}
                                            value={field.value}
                                            onValueChange={(value) => {
                                                field.onChange(value);
                                                form.setValue("subtype_id", undefined);
                                            }}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar tipo" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {vehicleTypesData?.data?.map((type) => (
                                                    <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="make_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Marca</FormLabel>
                                        <Select disabled={loading} value={field.value} onValueChange={field.onChange}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar marca" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {makesData?.data?.map((make) => (
                                                    <SelectItem key={make.id} value={make.id}>{make.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </section>

                    <section className="space-y-4">
                        <SectionTitle>Características</SectionTitle>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="subtype_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <div className="flex items-center justify-between">
                                            <FormLabel>Subtipo</FormLabel>
                                            <Link to="/vehicle-subtypes" className="text-xs text-primary hover:underline" onClick={onClose}>
                                                Administrar
                                            </Link>
                                        </div>
                                        <Select
                                            disabled={loading || !vehicleTypeId}
                                            value={field.value ?? NO_SUBTYPE}
                                            onValueChange={(value) => field.onChange(value === NO_SUBTYPE ? undefined : value)}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Sin subtipo" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value={NO_SUBTYPE}>Sin subtipo</SelectItem>
                                                {subtypesData?.data?.map((subtype) => (
                                                    <SelectItem key={subtype.id} value={subtype.id}>{subtype.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="engine_cc"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Cilindrada (cc)</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                disabled={loading}
                                                placeholder="Ej. 190"
                                                value={field.value ?? ""}
                                                onChange={(event) =>
                                                    field.onChange(event.target.value === "" ? undefined : Number(event.target.value))
                                                }
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </section>

                    <section className="space-y-4">
                        <SectionTitle
                            aside={
                                <div className="flex items-center gap-3 text-xs">
                                    <span className="text-muted-foreground">
                                        {selectedColorIds.length} de {allColors.length}
                                    </span>
                                    <button
                                        type="button"
                                        className="text-primary hover:underline"
                                        onClick={() => form.setValue("color_ids", allColors.map((color) => color.id))}
                                    >
                                        Todos
                                    </button>
                                    <button
                                        type="button"
                                        className="text-primary hover:underline"
                                        onClick={() => form.setValue("color_ids", [])}
                                    >
                                        Ninguno
                                    </button>
                                </div>
                            }
                        >
                            Colores de este modelo
                        </SectionTitle>
                        <FormField
                            control={form.control}
                            name="color_ids"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex flex-wrap gap-2">
                                        {allColors.map((color) => {
                                            const selected = (field.value ?? []).includes(color.id);
                                            return (
                                                <button
                                                    key={color.id}
                                                    type="button"
                                                    disabled={loading}
                                                    aria-pressed={selected}
                                                    onClick={() => field.onChange(toggleColor(color.id, field.value ?? []))}
                                                    className={cn(
                                                        "flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                                                        selected
                                                            ? "border-primary bg-primary/10 font-medium"
                                                            : "text-muted-foreground hover:bg-muted",
                                                    )}
                                                >
                                                    <span
                                                        className="h-4 w-4 rounded-full border"
                                                        style={{ backgroundColor: color.hex || "#e5e7eb" }}
                                                    />
                                                    {color.name}
                                                    {selected && <Check className="h-3.5 w-3.5" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {selectedColorIds.length === 0
                                            ? "Si no marcas ninguno, al registrar un vehículo de este modelo se mostrarán todos los colores."
                                            : "Al registrar un vehículo de este modelo solo se mostrarán los colores marcados."}
                                    </p>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </section>
                </form>
            </Form>
        </FormDialog>
    );
}
