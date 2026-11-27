import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Modal } from "@/components/custom/modal";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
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
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import { buildVehicleSchema, VehicleFormValues } from "@/types/vehicles";
import { usePublicTenant } from "@/hooks/use-public-tenant";
import { isPlateRequired } from "@/types/tenants";
import { getModels } from "@/services/model-service";
import { userService } from "@/services/user-service";
import vehicleColors from "@/data/vehicle-colors.json";

interface VehicleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: VehicleFormValues) => void;
    loading: boolean;
    initialData?: any;
}

export const VehicleModal: React.FC<VehicleModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    initialData,
}) => {
    const [isMounted, setIsMounted] = useState(false);

    // Estados para el Buscador de Usuario
    const [openUser, setOpenUser] = useState(false);
    const [searchUser, setSearchUser] = useState("");

    const { data: modelsData } = useQuery({
        queryKey: ["models"],
        queryFn: getModels,
    });

    const { data: usersData } = useQuery({
        queryKey: ["users", "simple", "vehicle-modal"],
        queryFn: () => userService.getSimpleUsers(),
        enabled: isOpen,
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
    });

    const { data: publicTenant } = usePublicTenant();
    const plateRequired = isPlateRequired(publicTenant?.settings);
    const schema = useMemo(() => buildVehicleSchema(plateRequired), [plateRequired]);

    const form = useForm<VehicleFormValues>({
        resolver: zodResolver(schema) as any,
        defaultValues: initialData ? {
            placa: initialData.placa,
            description: initialData.description || "",
            chasis: initialData.chasis || "",
            color: initialData.color || "",
            year: initialData.year,
            km_liter: initialData.km_liter ?? 0,
            user_id: initialData.user.id,
            model_id: initialData.model.id,
        } : {
            placa: "",
            description: "",
            chasis: "",
            color: "",
            year: 2024,
            km_liter: 0,
            user_id: "",
            model_id: "",
        },
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (initialData) {
            form.reset({
                placa: initialData.placa,
                description: initialData.description || "",
                chasis: initialData.chasis || "",
                color: initialData.color || "",
                year: initialData.year,
                km_liter: initialData.km_liter ?? 0,
                user_id: initialData.user.id,
                model_id: initialData.model.id,
            });
        } else {
            form.reset({
                placa: "",
                description: "",
                chasis: "",
                color: "",
                year: 2024,
                km_liter: 0,
                user_id: "",
                model_id: "",
            });
        }

        if (!isOpen) {
            setOpenUser(false);
            setSearchUser("");
        }
    }, [initialData, form, isOpen]);

    const filteredUsers = useMemo(() => {
        const list = usersData?.data || [];
        if (!searchUser) return list;
        const lowerSearch = searchUser.toLowerCase();
        return list.filter((user) =>
            user.name.toLowerCase().includes(lowerSearch) ||
            user.username?.toLowerCase().includes(lowerSearch)
        );
    }, [usersData, searchUser]);

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            title={initialData ? "Editar Vehículo" : "Crear Vehículo"}
            description={initialData ? "Editar detalles." : "Agregar nuevo vehículo."}
            isOpen={isOpen}
            onClose={onClose}
            className="sm:max-w-4xl"
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">

                    {/* FILA 1: Placa, Año y Color */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                            control={form.control}
                            name="placa"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Placa {!plateRequired && <span className="text-xs font-normal text-muted-foreground">(Opcional)</span>}</FormLabel>
                                    <FormControl>
                                        <Input disabled={loading} placeholder={plateRequired ? "1234ABC" : "Sin placa"} {...field} maxLength={8} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="year"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Año</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            disabled={loading}
                                            placeholder="2024"
                                            {...field}
                                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                                        />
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
                                    <Select
                                        disabled={loading}
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccionar color" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {(vehicleColors as string[]).map((c) => (
                                                <SelectItem key={c} value={c}>
                                                    {c}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    {/* FILA 2: Chasis */}
                    <FormField
                        control={form.control}
                        name="chasis"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Chasis (VIN)</FormLabel>
                                <FormControl>
                                    <Input
                                        disabled={loading}
                                        placeholder="Ingrese el Chasis o VIN"
                                        {...field}
                                        maxLength={20}
                                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                                        value={field.value?.toUpperCase() || ""}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* FILA 3: Descripción */}
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descripción</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Descripción" {...field} maxLength={200} value={field.value || ""} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* FILA 4: Modelo y Usuario (AQUÍ ESTABA EL PROBLEMA) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="model_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Modelo</FormLabel>
                                    <Select
                                        disabled={loading}
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccionar modelo" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {modelsData?.data?.map((model) => (
                                                <SelectItem key={model.id} value={model.id}>
                                                    {model.name} - {model.make.make_name}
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
                            name="user_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Usuario</FormLabel>
                                    <Popover open={openUser} onOpenChange={setOpenUser} modal={true}>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant="outline"
                                                    role="combobox"
                                                    disabled={loading}
                                                    className={cn(
                                                        "w-full justify-between active:scale-100 font-normal",
                                                        // Forzamos h-10 y px-3 para igualar al SelectTrigger
                                                        "h-10 px-3",
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                >
                                                    <span className="truncate">
                                                        {field.value
                                                            ? usersData?.data?.find(u => u.id === field.value)?.name || "Usuario seleccionado"
                                                            : "Seleccionar usuario"}
                                                    </span>
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>

                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0 z-[99999]" align="start">
                                            <div className="p-2 border-b">
                                                <Input
                                                    placeholder="Buscar usuario..."
                                                    className="h-9"
                                                    value={searchUser}
                                                    onChange={(e) => setSearchUser(e.target.value)}
                                                />
                                            </div>
                                            <div className="max-h-[200px] overflow-y-auto p-1">
                                                {filteredUsers.length === 0 && (
                                                    <div className="py-4 text-center text-sm text-muted-foreground">
                                                        No encontrado.
                                                    </div>
                                                )}
                                                {filteredUsers.map((user) => (
                                                    <div
                                                        key={user.id}
                                                        onClick={() => {
                                                            form.setValue("user_id", user.id, { shouldValidate: true });
                                                            setOpenUser(false);
                                                        }}
                                                        className={cn(
                                                            "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground transition-colors",
                                                            user.id === field.value && "bg-accent text-accent-foreground font-medium"
                                                        )}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                user.id === field.value ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        <div className="flex flex-col text-left">
                                                            <span>{user.name}</span>
                                                            <span className="text-xs text-muted-foreground">{user.username}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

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