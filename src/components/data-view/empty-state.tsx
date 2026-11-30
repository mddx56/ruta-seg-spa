import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
    return (
        <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                <div className="rounded-full bg-primary/10 p-4 text-primary">
                    <Icon className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
                {action}
            </CardContent>
        </Card>
    );
}
