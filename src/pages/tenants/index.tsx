import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { LogIn, LogOut, Pencil, Plus } from "lucide-react";
import { toast } from "react-hot-toast";

import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    createTenant,
    getTenants,
    toggleTenantStatus,
    updateTenant,
} from "@/services/tenant-service";
import { getTenantOverride, setTenantOverride } from "@/lib/tenant";
import { isGoogleLoginEnabled, isPlateRequired, Tenant, TenantPayload } from "@/types/tenants";
import { TenantModal } from "./components/tenant-modal";

const TENANTS_QUERY_KEY = ["tenants"];

export default function TenantsPage() {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<Tenant | null>(null);
    const activeOverride = getTenantOverride();
    const queryClient = useQueryClient();

    const { data: tenants = [], isLoading } = useQuery({
        queryKey: TENANTS_QUERY_KEY,
        queryFn: getTenants,
    });

    const onMutationError = (error: Error) => toast.error(error.message || "Algo salió mal.");

    const saveMutation = useMutation({
        mutationFn: (payload: TenantPayload) =>
            selected ? updateTenant(selected.id, payload) : createTenant(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: TENANTS_QUERY_KEY });
            toast.success(selected ? "Empresa actualizada." : "Empresa creada.");
            closeModal();
        },
        onError: onMutationError,
    });

    const statusMutation = useMutation({
        mutationFn: (id: string) => toggleTenantStatus(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: TENANTS_QUERY_KEY }),
        onError: onMutationError,
    });

    const openModal = (tenant: Tenant | null) => {
        setSelected(tenant);
        setOpen(true);
    };

    const closeModal = () => {
        setOpen(false);
        setSelected(null);
    };

    // Recarga completa: las cachés de react-query y los WebSocket abiertos son del tenant anterior.
    const switchTenant = (slug: string | null) => {
        setTenantOverride(slug);
        window.location.assign("/dashboard");
    };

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
                    className="flex flex-wrap items-center justify-between gap-2"
                >
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Empresas</h2>
                        {activeOverride && (
                            <p className="text-sm text-muted-foreground">
                                Operando en <span className="font-medium">{activeOverride}</span>.
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {activeOverride && (
                            <Button variant="outline" onClick={() => switchTenant(null)}>
                                <LogOut className="mr-2 h-4 w-4" /> Volver a mi empresa
                            </Button>
                        )}
                        <Button onClick={() => openModal(null)}>
                            <Plus className="mr-2 h-4 w-4" /> Agregar
                        </Button>
                    </div>
                </motion.div>

                {isLoading ? (
                    <div className="flex h-64 items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Empresa</TableHead>
                                    <TableHead>Dominios</TableHead>
                                    <TableHead>Reglas</TableHead>
                                    <TableHead>Push</TableHead>
                                    <TableHead>Activa</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tenants.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                            Sin empresas.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {tenants.map((tenant) => (
                                    <TableRow key={tenant.id}>
                                        <TableCell>
                                            <div className="font-medium">{tenant.name}</div>
                                            <div className="text-xs text-muted-foreground">{tenant.slug}</div>
                                        </TableCell>
                                        <TableCell className="max-w-[220px] truncate text-sm">
                                            {tenant.domains?.length ? tenant.domains.join(", ") : "—"}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                <Badge variant="outline">
                                                    {isPlateRequired(tenant.settings) ? "Placa obligatoria" : "Placa opcional"}
                                                </Badge>
                                                {isGoogleLoginEnabled(tenant.settings) && (
                                                    <Badge variant="outline">Google</Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={tenant.has_notifications_api_key ? "default" : "secondary"}>
                                                {tenant.has_notifications_api_key ? "Configurada" : "Sin key"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Switch
                                                checked={tenant.status}
                                                disabled={statusMutation.isPending}
                                                onCheckedChange={() => statusMutation.mutate(tenant.id)}
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    title="Operar en esta empresa"
                                                    disabled={!tenant.status || activeOverride === tenant.slug}
                                                    onClick={() => switchTenant(tenant.slug)}
                                                >
                                                    <LogIn className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="sm" title="Editar" onClick={() => openModal(tenant)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}

                <TenantModal
                    isOpen={open}
                    onClose={closeModal}
                    onConfirm={(payload) => saveMutation.mutate(payload)}
                    loading={saveMutation.isPending}
                    initialData={selected}
                />
            </LayoutBody>
        </Layout>
    );
}
