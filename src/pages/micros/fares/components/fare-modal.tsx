import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Modal } from "@/components/custom/modal";
import { Button } from "@/components/ui/button";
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
import { DatePicker } from "@/components/custom/date-picker";
import { routeFareSchema, RouteFareFormValues, RouteFare } from "@/types/micro";
import { getRoutes } from "@/services/micro-route-service";

interface FareModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: RouteFareFormValues) => void;
    loading: boolean;
    initialData?: RouteFare | null;
}

export const FareModal: React.FC<FareModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
}) => {
    const [isMounted, setIsMounted] = useState(false);

    const { data: routesData } = useQuery({
        queryKey: ["micro-routes", "select"],
        queryFn: () => getRoutes(),
        enabled: isOpen,
    });

    const form = useForm<RouteFareFormValues>({
        resolver: zodResolver(routeFareSchema) as any,
        defaultValues: initialData ? {
            route_id: initialData.route_id,
            amount_per_lap: initialData.amount_per_lap,
            effective_from: initialData.effective_from,
        } : {
            route_id: "",
            amount_per_lap: 0,
            effective_from: undefined,
        },
    });

    const effectiveFrom = form.watch("effective_from");

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (initialData) {
            form.reset({
                route_id: initialData.route_id,
                amount_per_lap: initialData.amount_per_lap,
                effective_from: initialData.effective_from,
            });
        } else {
            form.reset({ route_id: "", amount_per_lap: 0, effective_from: undefined });
        }
    }, [initialData, form, isOpen]);

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            title={initialData ? "Editar Tarifa" : "Crear Tarifa"}
            description={initialData ? "Editar monto y vigencia." : "Definir monto por vuelta de una ruta."}
            isOpen={isOpen}
            onClose={onClose}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="route_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Ruta</FormLabel>
                                <Select
                                    disabled={loading}
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar ruta" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {routesData?.map((r) => (
                                            <SelectItem key={r.id} value={r.id}>
                                                {r.name}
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
                        name="amount_per_lap"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Monto por Vuelta (Bs.)</FormLabel>
                                <FormControl>
                                    <Input type="number" step="0.01" disabled={loading} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormItem>
                        <FormLabel>Vigente Desde <span className="text-xs font-normal text-muted-foreground">(Opcional)</span></FormLabel>
                        <DatePicker
                            date={effectiveFrom ? new Date(effectiveFrom) : undefined}
                            setDate={(date) => form.setValue("effective_from", date ? date.toISOString() : undefined)}
                        />
                    </FormItem>

                    <div className="pt-6 space-x-2 flex items-center justify-end w-full">
                        <Button disabled={loading} variant="outline" onClick={onClose} type="button">
                            Cancelar
                        </Button>
                        <Button disabled={loading} type="submit">
                            {initialData ? "Guardar Cambios" : "Crear"}
                        </Button>
                    </div>
                </form>
            </Form>
        </Modal>
    );
};
