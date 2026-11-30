import { useMemo, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchableSelect } from "@/components/common/searchable-select";
import { getModels } from "@/services/model-service";
import { getModelColors } from "@/services/catalog-service";
import { getVehicleTypes } from "@/services/vehicletype-service";
import { makesOf, modelsOf, selectionOfModel, type CatalogSelection } from "@/lib/vehicle-catalog";
import type { VehicleFormValues } from "@/types/vehicles";

interface VehicleCatalogFieldsProps {
    form: UseFormReturn<VehicleFormValues>;
    loading: boolean;
}

export function VehicleCatalogFields({ form, loading }: VehicleCatalogFieldsProps) {
    const [picked, setPicked] = useState<CatalogSelection>({});

    const { data: modelsData } = useQuery({ queryKey: ["models"], queryFn: () => getModels() });
    const { data: typesData } = useQuery({ queryKey: ["vehicleTypes"], queryFn: getVehicleTypes });

    const models = useMemo(() => modelsData?.data ?? [], [modelsData]);
    const modelId = form.watch("model_id");
    const selectedModel = models.find((model) => model.id === modelId);

    const selection = useMemo<CatalogSelection>(() => {
        const fromModel = selectionOfModel(selectedModel);
        return { vehicleTypeId: picked.vehicleTypeId ?? fromModel.vehicleTypeId, makeId: picked.makeId ?? fromModel.makeId };
    }, [picked, selectedModel]);

    const { data: colorsData } = useQuery({
        queryKey: ["model-colors", modelId],
        queryFn: () => getModelColors(modelId),
        enabled: !!modelId,
    });

    const makes = useMemo(() => makesOf(models, selection), [models, selection]);
    const filteredModels = useMemo(() => modelsOf(models, selection), [models, selection]);

    const makeOptions = useMemo(() => makes.map((make) => ({ value: make.id, label: make.make_name })), [makes]);
    const modelOptions = useMemo(
        () =>
            filteredModels.map((model) => ({
                value: model.id,
                label: [model.name, model.subtype?.name, model.engine_cc ? `${model.engine_cc} cc` : ""].filter(Boolean).join(" · "),
            })),
        [filteredModels],
    );

    const clearFrom = (fields: Array<"model_id" | "color">) =>
        fields.forEach((field) => form.setValue(field, "", { shouldValidate: false }));

    // Radix Select emite "" al montar sus opciones: ignorarlo evita borrar el modelo y el color ya cargados.
    const changeType = (vehicleTypeId: string) => {
        if (!vehicleTypeId || vehicleTypeId === selection.vehicleTypeId) return;
        setPicked({ vehicleTypeId, makeId: "" });
        clearFrom(["model_id", "color"]);
    };
    const changeMake = (makeId: string) => {
        if (!makeId || makeId === selection.makeId) return;
        setPicked({ vehicleTypeId: selection.vehicleTypeId, makeId });
        clearFrom(["model_id", "color"]);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormItem>
                <FormLabel>Tipo de vehículo</FormLabel>
                <Select disabled={loading} value={selection.vehicleTypeId ?? ""} onValueChange={changeType}>
                    <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Seleccionar tipo" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {typesData?.data?.map((type) => (
                            <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </FormItem>

            <FormItem>
                <FormLabel>Marca</FormLabel>
                <SearchableSelect
                    options={makeOptions}
                    value={selection.makeId ?? ""}
                    onChange={changeMake}
                    placeholder={selection.vehicleTypeId ? "Seleccionar marca" : "Primero elige el tipo"}
                    searchPlaceholder="Buscar marca…"
                    disabled={loading || !selection.vehicleTypeId}
                />
            </FormItem>

            <FormField
                control={form.control}
                name="model_id"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>
                            Modelo
                            {selectedModel?.engine_cc && (
                                <span className="ml-2 text-xs font-normal text-muted-foreground">{selectedModel.engine_cc} cc</span>
                            )}
                        </FormLabel>
                        <SearchableSelect
                            options={modelOptions}
                            value={field.value}
                            onChange={(value) => {
                                field.onChange(value);
                                clearFrom(["color"]);
                            }}
                            placeholder={selection.makeId ? "Seleccionar modelo" : "Primero elige la marca"}
                            searchPlaceholder="Buscar modelo…"
                            disabled={loading || !selection.makeId}
                        />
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
                        <Select disabled={loading || !modelId} value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder={modelId ? "Seleccionar color" : "Primero elige el modelo"} />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {colorsData?.data?.colors.map((color) => (
                                    <SelectItem key={color.id} value={color.name}>
                                        <span className="flex items-center gap-2">
                                            {color.hex && (
                                                <span className="h-3 w-3 rounded-full border" style={{ backgroundColor: color.hex }} />
                                            )}
                                            {color.name}
                                        </span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
    );
}
