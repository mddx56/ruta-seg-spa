import { Eye, Pencil, QrCode, Trash2 } from "lucide-react";

import { RowMenu, type RowMenuItem } from "@/components/data-view/row-menu";
import type { Vehicle } from "@/types/vehicles";

export interface VehicleActions {
    onView: (vehicle: Vehicle) => void;
    onEdit: (vehicle: Vehicle) => void;
    onQr: (vehicle: Vehicle) => void;
    onDelete: (vehicle: Vehicle) => void;
}

export type VehicleActionHandlers = Partial<VehicleActions>;

function menuItems(vehicle: Vehicle, { onView, onEdit, onQr, onDelete }: VehicleActionHandlers): RowMenuItem[] {
    return [
        { label: "Ver detalle", icon: Eye, onSelect: () => onView?.(vehicle), hidden: !onView },
        { label: "Editar", icon: Pencil, onSelect: () => onEdit?.(vehicle), hidden: !onEdit },
        { label: "Código QR", icon: QrCode, onSelect: () => onQr?.(vehicle), hidden: !onQr },
        { label: "Dar de baja", icon: Trash2, onSelect: () => onDelete?.(vehicle), hidden: !onDelete, separated: true, destructive: true },
    ];
}

interface VehicleRowMenuProps {
    vehicle: Vehicle;
    actions: VehicleActionHandlers;
    compact?: boolean;
}

export function VehicleRowMenu({ vehicle, actions, compact }: VehicleRowMenuProps) {
    return <RowMenu items={menuItems(vehicle, actions)} compact={compact} />;
}
