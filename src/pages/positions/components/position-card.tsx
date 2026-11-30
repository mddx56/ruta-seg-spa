import { Satellite } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { NumberedPosition } from "@/types/positions";
import { formatTime } from "../lib/format";
import { BatteryValue, IgnitionBadge, SpeedValue } from "./position-columns";

interface PositionCardProps {
    position: NumberedPosition;
    onOpen: (position: NumberedPosition) => void;
}

export function PositionCard({ position, onOpen }: PositionCardProps) {
    return (
        <Card className="cursor-pointer space-y-2 p-3 transition-shadow hover:shadow-md" onClick={() => onOpen(position)}>
            <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold tabular-nums">{formatTime(position.device_time)}</span>
                <span className="font-mono text-xs text-muted-foreground">#{position.order}</span>
            </div>
            <SpeedValue speed={position.speed} />
            <div className="flex flex-wrap items-center gap-2">
                <BatteryValue percent={position.battery} />
                <IgnitionBadge on={position.ignition} />
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400">
                    <Satellite className="h-3.5 w-3.5" />
                    {position.satellites}
                </span>
            </div>
        </Card>
    );
}

export function PositionCardSkeleton() {
    return (
        <Card className="space-y-2 p-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-32" />
        </Card>
    );
}
