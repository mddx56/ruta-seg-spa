import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

import { getVehicleHistory, type VehicleHistoryEntry } from "@/services/photo-service";

const FIELD_LABELS: Record<string, string> = {
    placa: "Placa",
    chasis: "Chasis",
    color: "Color",
    description: "Descripción",
    year: "Año",
    km_liter: "Km por litro",
    user_id: "Dueño",
    model_id: "Modelo",
};

const ROLE_LABELS: Record<string, string> = {
    user: "Usuario",
    admin: "Administrador",
    installer: "Instalador",
    super_admin: "Super administrador",
};

const display = (value: unknown) => (value === "" || value == null ? "vacío" : String(value));

function describe(entry: VehicleHistoryEntry): string[] {
    const { before = {}, after = {} } = entry.change ?? {};
    switch (entry.action) {
        case "create":
            return ["Registró el vehículo."];
        case "delete":
            return ["Cambió el estado del vehículo (alta o baja)."];
        case "photo_add":
            return ["Agregó una foto."];
        case "photo_delete":
            return ["Eliminó una foto."];
        case "photo_primary":
            return ["Cambió la foto principal."];
        default:
            return Object.keys(after).map(
                (field) => `${FIELD_LABELS[field] ?? field}: ${display(before[field])} → ${display(after[field])}`,
            );
    }
}

interface VehicleHistoryProps {
    vehicleId: string;
}

export function VehicleHistory({ vehicleId }: VehicleHistoryProps) {
    const { data: entries = [], isLoading } = useQuery({
        queryKey: ["vehicle-history", vehicleId],
        queryFn: () => getVehicleHistory(vehicleId),
    });

    return (
        <section className="space-y-3">
            <h3 className="border-b pb-2 text-sm font-semibold">Historial de cambios</h3>
            {isLoading ? (
                <p className="text-xs text-muted-foreground">Cargando…</p>
            ) : entries.length === 0 ? (
                <p className="text-xs text-muted-foreground">Todavía no hay cambios registrados.</p>
            ) : (
                <ul className="max-h-56 space-y-3 overflow-y-auto pr-1">
                    {entries.map((entry) => (
                        <li key={entry.id} className="rounded-md border p-3 text-sm">
                            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                                <span>{ROLE_LABELS[entry.actor_role] ?? entry.actor_role}</span>
                                <span>{format(new Date(entry.created_at), "dd/MM/yyyy HH:mm")}</span>
                            </div>
                            {describe(entry).map((line) => (
                                <p key={line}>{line}</p>
                            ))}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
