import { FormDialog } from "@/components/custom/form-dialog";
import { BaseMap, MapControls } from "@/components/map/base-map";
import type { NumberedPosition } from "@/types/positions";
import { PositionsRouteLayer } from "./positions-route-layer";

interface PositionsMapDialogProps {
    isOpen: boolean;
    onClose: () => void;
    positions: NumberedPosition[];
    focus?: NumberedPosition;
    subtitle: string;
}

const LegendDot = ({ color, label }: { color: string; label: string }) => (
    <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-full ring-2 ring-white/60" style={{ backgroundColor: color }} />
        {label}
    </span>
);

export function PositionsMapDialog({ isOpen, onClose, positions, focus, subtitle }: PositionsMapDialogProps) {
    const start = positions[0];

    return (
        <FormDialog title="Recorrido del día" description={subtitle} isOpen={isOpen} onClose={onClose} size="xl" flush>
            <div className="relative h-[60vh] min-h-[320px]">
                {isOpen && start && (
                    <BaseMap center={[start.longitude, start.latitude]} zoom={14} className="h-full w-full">
                        <PositionsRouteLayer positions={positions} focus={focus} />
                        <MapControls />
                        <div className="absolute left-3 top-3 z-[1000] flex gap-3 rounded-full bg-background/90 px-3 py-1.5 text-xs shadow-md backdrop-blur">
                            <LegendDot color="#22c55e" label="Inicio" />
                            <LegendDot color="#111827" label="Fin" />
                        </div>
                    </BaseMap>
                )}
            </div>
        </FormDialog>
    );
}
