import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { Check, ChevronsUpDown } from "lucide-react"; // Se eliminó Search
import { Modal } from "@/components/custom/modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { deviceInstallationSchema, DeviceInstallationFormValues } from "@/types/schemas";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useQuery } from "@tanstack/react-query";
import { getVehiclesSimple } from "@/services/vehicle-service";
import { deviceService } from "@/services/device-service";

interface InstallationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: DeviceInstallationFormValues) => void;
    loading: boolean;
}

export const InstallationModal: React.FC<InstallationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
}) => {
    const [isMounted, setIsMounted] = useState(false);

    // Estados para los Popovers
    const [openImei, setOpenImei] = useState(false);
    const [openVehicle, setOpenVehicle] = useState(false);

    // Estados para la búsqueda manual
    const [searchImei, setSearchImei] = useState("");
    const [searchVehicle, setSearchVehicle] = useState("");

    const form = useForm<DeviceInstallationFormValues>({
        resolver: zodResolver(deviceInstallationSchema),
        mode: "onChange",
        defaultValues: {
            imei: "",
            vehicle_id: "",
            install_reason: "",
        },
    });

    const { data: vehiclesData } = useQuery({
        queryKey: ["vehicles-simple", "available"],
        queryFn: () => getVehiclesSimple(true),
    });

    const { data: devicesData } = useQuery({
        queryKey: ["devices-simple", "available"],
        queryFn: () => deviceService.getDevicesSimple(true),
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (!isOpen) {
            form.reset({ imei: "", vehicle_id: "", install_reason: "" });
            setOpenImei(false);
            setOpenVehicle(false);
            setSearchImei("");
            setSearchVehicle("");
        }
    }, [isOpen, form]);

    // Filtrado manual
    const filteredDevices = useMemo(() => {
        const list = devicesData || [];
        if (!searchImei) return list;
        return list.filter(d => d.imei.toLowerCase().includes(searchImei.toLowerCase()));
    }, [devicesData, searchImei]);

    const filteredVehicles = useMemo(() => {
        const list = Array.isArray(vehiclesData) ? vehiclesData : (vehiclesData?.data || []);
        if (!searchVehicle) return list;
        return list.filter((v: any) =>
            v.placa.toLowerCase().includes(searchVehicle.toLowerCase()) ||
            v.model_name.toLowerCase().includes(searchVehicle.toLowerCase())
        );
    }, [vehiclesData, searchVehicle]);

    const vehicles = Array.isArray(vehiclesData) ? vehiclesData : (vehiclesData?.data || []);

    if (!isMounted) return null;

    return (
        <Modal
            title="Nueva Instalación"
            description="Instalar un dispositivo en un vehículo."
            isOpen={isOpen}
            onClose={onClose}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onConfirm)} className="space-y-4">

                    {/* --- CAMPO IMEI --- */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex flex-col space-y-2"
                    >
                        <FormField
                            control={form.control}
                            name="imei"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>IMEI del Dispositivo</FormLabel>
                                    <Popover open={openImei} onOpenChange={setOpenImei} modal={true}>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant="outline"
                                                    role="combobox"
                                                    disabled={loading}
                                                    className={cn(
                                                        "w-full justify-between active:scale-100 font-normal", // font-normal iguala a input
                                                        "h-10 px-3", // Altura y padding estándar
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                >
                                                    {field.value
                                                        ? devicesData?.find(d => d.imei === field.value)?.imei
                                                        : "Seleccionar dispositivo..."}
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0 z-[99999]" align="start">
                                            {/* Buscador Limpio */}
                                            <div className="p-2 border-b">
                                                <Input
                                                    placeholder="Buscar IMEI..."
                                                    className="h-9"
                                                    value={searchImei}
                                                    onChange={(e) => setSearchImei(e.target.value)}
                                                    autoFocus
                                                />
                                            </div>
                                            {/* Lista Manual */}
                                            <div className="max-h-[200px] overflow-y-auto p-1">
                                                {filteredDevices.length === 0 && (
                                                    <div className="py-4 text-center text-sm text-muted-foreground">
                                                        No encontrado.
                                                    </div>
                                                )}
                                                {filteredDevices.map((device) => (
                                                    <div
                                                        key={device.imei}
                                                        onClick={() => {
                                                            form.setValue("imei", device.imei, { shouldValidate: true });
                                                            setOpenImei(false);
                                                        }}
                                                        className={cn(
                                                            "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground transition-colors",
                                                            device.imei === field.value && "bg-accent text-accent-foreground font-medium"
                                                        )}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                device.imei === field.value ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {device.imei}
                                                    </div>
                                                ))}
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </motion.div>

                    {/* --- CAMPO VEHÍCULO --- */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <FormField
                            control={form.control}
                            name="vehicle_id"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Vehículo</FormLabel>
                                    <Popover open={openVehicle} onOpenChange={setOpenVehicle} modal={true}>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant="outline"
                                                    role="combobox"
                                                    disabled={loading}
                                                    className={cn(
                                                        "w-full justify-between active:scale-100 font-normal",
                                                        "h-10 px-3",
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                >
                                                    <span className="truncate">
                                                        {field.value
                                                            ? vehicles.find((v: any) => v.id === field.value)?.placa
                                                            : "Seleccionar vehículo..."}
                                                    </span>
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0 z-[99999]" align="start">
                                            {/* Buscador Limpio */}
                                            <div className="p-2 border-b">
                                                <Input
                                                    placeholder="Buscar placa o modelo..."
                                                    className="h-9"
                                                    value={searchVehicle}
                                                    onChange={(e) => setSearchVehicle(e.target.value)}
                                                    autoFocus
                                                />
                                            </div>
                                            {/* Lista Manual */}
                                            <div className="max-h-[200px] overflow-y-auto p-1">
                                                {filteredVehicles.length === 0 && (
                                                    <div className="py-4 text-center text-sm text-muted-foreground">
                                                        No encontrado.
                                                    </div>
                                                )}
                                                {filteredVehicles.map((vehicle: any) => (
                                                    <div
                                                        key={vehicle.id}
                                                        onClick={() => {
                                                            form.setValue("vehicle_id", vehicle.id, { shouldValidate: true });
                                                            setOpenVehicle(false);
                                                        }}
                                                        className={cn(
                                                            "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground transition-colors",
                                                            vehicle.id === field.value && "bg-accent text-accent-foreground font-medium"
                                                        )}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                vehicle.id === field.value ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        <div className="flex flex-col text-left">
                                                            <span className="font-medium">{vehicle.placa}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {vehicle.model_name} ({vehicle.make_name})
                                                            </span>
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
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <FormField
                            control={form.control}
                            name="install_reason"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Razón de Instalación</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            disabled={loading}
                                            placeholder="Ej: Instalación inicial, Reemplazo, etc."
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="pt-6 space-x-2 flex items-center justify-end w-full"
                    >
                        <Button disabled={loading} variant="outline" onClick={onClose} type="button">
                            Cancelar
                        </Button>
                        <Button disabled={loading} type="submit">
                            Instalar
                        </Button>
                    </motion.div>
                </form>
            </Form>
        </Modal>
    );
};