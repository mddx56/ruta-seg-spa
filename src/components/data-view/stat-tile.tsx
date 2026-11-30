import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

interface StatTileProps {
    icon: LucideIcon;
    label: string;
    value: string;
    index: number;
}

export function StatTile({ icon: Icon, label, value, index }: StatTileProps) {
    return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: index * 0.05 }}>
            <Card className="flex items-center gap-3 p-3">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="truncate text-lg font-bold leading-tight tabular-nums">{value}</p>
                </div>
            </Card>
        </motion.div>
    );
}
