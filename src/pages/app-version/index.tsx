import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";

import { Button } from "@/components/custom/button";
import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { motion } from "motion/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/custom/date-picker";
import { appVersionService } from "@/services/app-version-service";

const formSchema = z.object({
    version_name: z.string().min(1, "El nombre de la versión es requerido").max(50, "Máximo 50 caracteres"),
    version_code: z.string().min(1, "El código de la versión es requerido").max(10, "Máximo 10 caracteres"),
    // Removed optional() to match defaultValues strictly as strings. Empty string is valid.
    url_playstore: z.string().max(500, "Máximo 500 caracteres").refine(val => val === "" || z.string().url().safeParse(val).success, { message: "Debe ser una URL válida" }),
    url_applestore: z.string().max(500, "Máximo 500 caracteres").refine(val => val === "" || z.string().url().safeParse(val).success, { message: "Debe ser una URL válida" }),
    fecha_release: z.date(),
    mini_supported_version: z.string().min(1, "La versión mínima soportada es requerida").max(50, "Máximo 50 caracteres"),
    is_force_update: z.boolean().default(false),
    plataform: z.string().min(1, "La plataforma es requerida").max(50, "Máximo 50 caracteres"),
});

type FormValues = z.infer<typeof formSchema>;

export default function AppVersionPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [existingId, setExistingId] = useState<number | null>(null);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            version_name: "",
            version_code: "",
            url_playstore: "",
            url_applestore: "",
            fecha_release: new Date(),
            mini_supported_version: "",
            is_force_update: false,
            plataform: "android",
        },
    });

    useEffect(() => {
        fetchLatestVersion();
    }, []);

    const fetchLatestVersion = async () => {
        try {
            setIsLoading(true);
            const response = await appVersionService.getLatest();

            if (response.status && response.data && response.data.app_id) {
                setExistingId(response.data.app_id);

                // Parse date
                let releaseDate = new Date();
                if (response.data.fecha_release && response.data.fecha_release !== "0001-01-01T00:00:00Z") {
                    releaseDate = new Date(response.data.fecha_release);
                }

                form.reset({
                    version_name: response.data.version_name,
                    version_code: response.data.version_code,
                    url_playstore: response.data.url_playstore || "",
                    url_applestore: response.data.url_applestore || "",
                    fecha_release: releaseDate,
                    mini_supported_version: response.data.mini_supported_version,
                    is_force_update: response.data.is_force_update,
                    plataform: response.data.plataform || "android",
                });
            }
        } catch (error) {
            console.error("Error fetching app version:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const onSubmit = async (data: FormValues) => {
        try {
            setIsSaving(true);
            const payload = {
                version_name: data.version_name,
                version_code: data.version_code,
                url_playstore: data.url_playstore,
                url_applestore: data.url_applestore,
                fecha_release: format(data.fecha_release, "yyyy-MM-dd"), // Format date for API
                mini_supported_version: data.mini_supported_version,
                is_force_update: data.is_force_update,
                plataform: data.plataform,
            };

            if (existingId) {
                await appVersionService.update(existingId, payload);
                toast.success("Versión actualizada correctamente");
            } else {
                const response = await appVersionService.create(payload);
                if (response.data && response.data.app_id) {
                    setExistingId(response.data.app_id);
                }
                toast.success("Versión creada correctamente");
            }
        } catch (error: any) {
            console.error("Error saving app version:", error);
            toast.error(error.message || "Error al guardar la versión");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <Layout>
                <LayoutBody className="flex items-center justify-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </LayoutBody>
            </Layout>
        );
    }

    return (
        <Layout>
            <LayoutHeader>
                <TopNav links={topNav} />
                <div className="ml-auto flex items-center space-x-4">
                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>
            <LayoutBody className="space-y-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center justify-between space-y-2"
                >
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Versión de la App</h1>
                        <p className="text-muted-foreground">
                            Gestiona la última versión de la aplicación móvil
                        </p>
                    </div>
                </motion.div>
                <Card>
                    <CardHeader>
                        <CardTitle>{existingId ? "Editar Versión" : "Crear Nueva Versión"}</CardTitle>
                        <CardDescription>
                            {existingId
                                ? "Actualiza los detalles de la versión actual."
                                : "Configura la primera versión de la app."}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="version_name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nombre de la Versión</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="1.0.0" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="version_code"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Código de Versión</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="1" {...field} />
                                                </FormControl>
                                                <FormDescription>
                                                    Número interno de versión (Android versionCode / iOS build number)
                                                </FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="plataform"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Plataforma</FormLabel>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    defaultValue={field.value}
                                                    value={field.value}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Seleccionar plataforma" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="android">Android</SelectItem>
                                                        <SelectItem value="ios">iOS</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="fecha_release"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Fecha de Lanzamiento</FormLabel>
                                                <FormControl>
                                                    <DatePicker
                                                        date={field.value}
                                                        setDate={field.onChange}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="mini_supported_version"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Versión Mínima Soportada</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="1.0.0" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex flex-col space-y-2">
                                        <FormField
                                            control={form.control}
                                            name="is_force_update"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                                    <div className="space-y-0.5">
                                                        <FormLabel className="text-base">
                                                            Actualización Forzosa
                                                        </FormLabel>
                                                        <FormDescription>
                                                            Obligar a los usuarios a actualizar la app
                                                        </FormDescription>
                                                    </div>
                                                    <FormControl>
                                                        <Switch
                                                            checked={field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="url_playstore"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>URL Play Store</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="https://play.google.com/..." {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="url_applestore"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>URL Apple Store</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="https://apps.apple.com/..." {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <Button type="submit" loading={isSaving}>
                                    {existingId ? "Actualizar Versión" : "Crear Versión"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </LayoutBody>
        </Layout>
    );
}
