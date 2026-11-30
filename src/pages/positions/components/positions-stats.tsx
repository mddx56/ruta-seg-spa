import { Battery, Clock, MapPin, Navigation, Satellite } from "lucide-react";

import { StatTile } from "@/components/data-view/stat-tile";
import { Skeleton } from "@/components/ui/skeleton";
import type { NumberedPosition } from "@/types/positions";
import { summarize } from "../lib/format";

interface PositionsStatsProps {
    positions?: NumberedPosition[];
    isLoading: boolean;
}

const GRID = "grid grid-cols-2 gap-3 lg:grid-cols-5";

export function PositionsStats({ positions, isLoading }: PositionsStatsProps) {
    if (isLoading) {
        return (
            <div className={GRID}>
                {Array.from({ length: 5 }).map((_, index) => (
                    <Skeleton key={index} className="h-[66px] w-full" />
                ))}
            </div>
        );
    }

    const summary = summarize(positions ?? []);
    if (!summary) return null;

    const tiles = [
        { icon: MapPin, label: "Registros", value: String(summary.total) },
        { icon: Clock, label: "Recorrido", value: `${summary.firstTime} – ${summary.lastTime}` },
        { icon: Navigation, label: "Velocidad máxima", value: `${summary.maxSpeed} km/h` },
        { icon: Battery, label: "Batería promedio", value: `${summary.averageBattery}%` },
        { icon: Satellite, label: "Satélites promedio", value: String(summary.averageSatellites) },
    ];

    return (
        <div className={GRID}>
            {tiles.map((tile, index) => (
                <StatTile key={tile.label} {...tile} index={index} />
            ))}
        </div>
    );
}
