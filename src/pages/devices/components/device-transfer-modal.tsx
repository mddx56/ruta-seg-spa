import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { SearchableSelect } from "@/components/common/searchable-select";
import { FormDialog } from "@/components/custom/form-dialog";
import { getTenants } from "@/services/tenant-service";
import type { Device } from "@/types/schemas";

interface DeviceTransferModalProps {
    isOpen: boolean;
    onClose: () => void;
    device: Device | null;
    loading: boolean;
    onConfirm: (tenantId: string) => void;
}

export function DeviceTransferModal({ isOpen, onClose, device, loading, onConfirm }: DeviceTransferModalProps) {
    const [tenantId, setTenantId] = useState("");
    const { data: tenants = [] } = useQuery({ queryKey: ["tenants"], queryFn: getTenants, enabled: isOpen });

    useEffect(() => {
        if (!isOpen) setTenantId("");
    }, [isOpen]);

    return (
        <FormDialog
            isOpen={isOpen}
            onClose={onClose}
            size="sm"
            title="Transferir a otra empresa"
            description={`El dispositivo ${device?.imei ?? ""} pasará a la empresa que elijas.`}
            confirmLabel="Transferir"
            onConfirm={() => onConfirm(tenantId)}
            submitDisabled={!tenantId}
            loading={loading}
            destructive
        >
            <div className="space-y-4">
                <SearchableSelect
                    options={tenants.filter((tenant) => tenant.status).map((tenant) => ({ value: tenant.id, label: tenant.name }))}
                    value={tenantId}
                    onChange={setTenantId}
                    placeholder="Empresa destino"
                    searchPlaceholder="Buscar empresa…"
                />
                <p className="text-sm text-muted-foreground">
                    Si está instalado, se desinstala del vehículo. También se quita de sus grupos y reglas de alarma. El historial de
                    instalaciones y alertas se queda en la empresa de origen.
                </p>
            </div>
        </FormDialog>
    );
}
