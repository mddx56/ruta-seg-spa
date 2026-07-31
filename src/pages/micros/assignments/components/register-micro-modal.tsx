import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { AlertTriangle, Check, ChevronsUpDown } from "lucide-react";
import { Modal } from "@/components/custom/modal";
import { Button } from "@/components/ui/button";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import vehicleColors from "@/data/vehicle-colors.json";

import { registerMicroSchema, RegisterMicroFormValues } from "@/types/micro";
import { registerMicro } from "@/services/micro-vehicle-route-service";
import { getRoutes } from "@/services/micro-route-service";
import { getMakes } from "@/services/make-service";
import { getVehicleTypes, createVehicleType } from "@/services/vehicletype-service";
import { userService } from "@/services/user-service";
import { ApiError } from "@/services/api-client";

const BUS_TYPE_CODE = "BUS";

interface RegisterMicroModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const RegisterMicroModal: React.FC<RegisterMicroModalProps> = ({ isOpen, onClose }) => {
    const [isMounted, setIsMounted] = useState(false);
    const [assignRoute, setAssignRoute] = useState(false);
    const [openUser, setOpenUser] = useState(false);
    const [searchUser, setSearchUser] = useState("");

    const queryClient = useQueryClient();

    const { data: vehicleTypesData } = useQuery({
        queryKey: ["vehicle-types"],
        queryFn: () => getVehicleTypes(),
        enabled: isOpen,
    });

    const { data: makesData } = useQuery({
        queryKey: ["makes"],
        queryFn: () => getMakes(),
        enabled: isOpen,
    });

    const { data: routesData } = useQuery({
        queryKey: ["micro-routes", "select"],
        queryFn: () => getRoutes(),
        enabled: isOpen && assignRoute,
    });

    const { data: usersData } = useQuery({
        queryKey: ["users", "simple", "register-micro-modal"],
        queryFn: () => userService.getSimpleUsers(),
        enabled: isOpen,
        staleTime: 5 * 60 * 1000,
    });

    const busType = vehicleTypesData?.data?.find((t) => t.code === BUS_TYPE_CODE);

    const createBusTypeMutation = useMutation({
        mutationFn: () => createVehicleType({ name: "Microbús", code: BUS_TYPE_CODE }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["vehicle-types"] });
            toast.success('Tipo "Microbús" creado correctamente.');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.error || error?.response?.data?.message || "Algo salió mal.");
        },
    });

    const form = useForm<RegisterMicroFormValues>({
        resolver: zodResolver(registerMicroSchema) as any,
        defaultValues: {
            placa: "",
            description: "",
            year: new Date().getFullYear(),
            km_liter: 0,
            chasis: "",
            color: "",
            user_id: "",
            make_id: "",
            model_name: "",
            route_id: undefined,
            pin_number: "",
        },
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (!isOpen) {
            form.reset({
                placa: "",
                description: "",
                year: new Date().getFullYear(),
                km_liter: 0,
                chasis: "",
                color: "",
                user_id: "",
                make_id: "",
                model_name: "",
                route_id: undefined,
                pin_number: "",
            });
            setAssignRoute(false);
            setOpenUser(false);
            setSearchUser("");
        }
    }, [isOpen, form]);

    const filteredUsers = useMemo(() => {
        const list = usersData?.data || [];
        if (!searchUser) return list;
        const lower = searchUser.toLowerCase();
        return list.filter((u) => u.name.toLowerCase().includes(lower) || u.username?.toLowerCase().includes(lower));
    }, [usersData, searchUser]);

    const registerMutation = useMutation({
        mutationFn: (data: RegisterMicroFormValues) =>
            registerMicro({
                placa: data.placa,
                description: data.description || undefined,
                year: data.year,
                km_liter: data.km_liter,
                chasis: data.chasis || undefined,
                color: data.color || undefined,
                user_id: data.user_id,
                make_id: data.make_id,
                model_name: data.model_name,
                route_id: assignRoute ? data.route_id || undefined : undefined,
                pin_number: assignRoute ? data.pin_number || undefined : undefined,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["micro-vehicle-routes"] });
            toast.success("Micro registrado correctamente.");
            onClose();
        },
        onError: (error: any) => {
            toast.error(error instanceof ApiError ? error.message : "Algo salió mal.");
        },
    });

    const onSubmit = (data: RegisterMicroFormValues) => {
        registerMutation.mutate(data);
    };

    if (!isMounted) {
        return null;
    }

    const loading = registerMutation.isPending;

    return (
        <Modal
            title="Registrar Micro"
            description="Crea el vehículo (y su modelo si hace falta) y opcionalmente lo asigna a una ruta."
            isOpen={isOpen}
            onClose={onClose}
            className="sm:max-w-3xl"
        >
            {!busType && (
                <div className="flex items-center justify-between gap-4 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 mb-4">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 text-sm">
                        <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                        <span>No existe el tipo de vehículo "Microbús" (code: BUS). Es requerido antes de registrar un micro.</span>
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        disabled={createBusTypeMutation.isPending}
                        onClick={() => createBusTypeMutation.mutate()}
                    >
                        Crear tipo Microbús
                    </Button>
                </div>
            )}

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                            control={form.control}
                            name="placa"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Placa</FormLabel>
                                    <FormControl>
                                        <Input disabled={loading} placeholder="1234ABC" {...field} maxLength={8} />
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
                                        <Input type="number" disabled={loading} {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} />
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
                                    <Select disabled={loading} onValueChange={field.onChange} defaultValue={field.value || undefined}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccionar color" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {(vehicleColors as string[]).map((c) => (
                                                <SelectItem key={c} value={c}>{c}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="make_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Marca</FormLabel>
                                    <Select disabled={loading} onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccionar marca" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {makesData?.data?.map((m) => (
                                                <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="model_name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Modelo</FormLabel>
                                    <FormControl>
                                        <Input disabled={loading} placeholder="Microbús Línea 18" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="chasis"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Chasis (VIN) <span className="text-xs font-normal text-muted-foreground">(Opcional)</span></FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Ingrese el Chasis o VIN" {...field} value={field.value || ""} maxLength={20} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descripción</FormLabel>
                                <FormControl>
                                    <Input disabled={loading} placeholder="Descripción" {...field} value={field.value || ""} maxLength={200} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="user_id"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Dueño</FormLabel>
                                <Popover open={openUser} onOpenChange={setOpenUser} modal={true}>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                disabled={loading}
                                                className={cn(
                                                    "w-full justify-between active:scale-100 font-normal h-10 px-3",
                                                    !field.value && "text-muted-foreground"
                                                )}
                                            >
                                                <span className="truncate">
                                                    {field.value
                                                        ? usersData?.data?.find((u) => u.id === field.value)?.name || "Usuario seleccionado"
                                                        : "Seleccionar dueño"}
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
                                                <div className="py-4 text-center text-sm text-muted-foreground">No encontrado.</div>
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
                                                    <Check className={cn("mr-2 h-4 w-4", user.id === field.value ? "opacity-100" : "opacity-0")} />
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

                    <div className="flex items-center justify-between rounded-md border p-3">
                        <div>
                            <p className="text-sm font-medium">Asignar a una ruta ahora</p>
                            <p className="text-xs text-muted-foreground">Opcional. Puede asignarse después desde Asignaciones.</p>
                        </div>
                        <Switch checked={assignRoute} onCheckedChange={setAssignRoute} disabled={loading} />
                    </div>

                    {assignRoute && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="route_id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Ruta</FormLabel>
                                        <Select disabled={loading} onValueChange={field.onChange} defaultValue={field.value || undefined}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar ruta" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {routesData?.map((r) => (
                                                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="pin_number"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Número de Pin</FormLabel>
                                        <FormControl>
                                            <Input disabled={loading} placeholder="4" {...field} value={field.value || ""} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    )}

                    <div className="pt-6 space-x-2 flex items-center justify-end w-full">
                        <Button disabled={loading} variant="outline" onClick={onClose} type="button">
                            Cancelar
                        </Button>
                        <Button disabled={loading || !busType} type="submit">
                            Registrar Micro
                        </Button>
                    </div>
                </form>
            </Form>
        </Modal>
    );
};
