import { CheckCircle2, Shield, ShieldAlert } from "lucide-react";

import { ProfilePhotoUploader } from "@/components/photos/profile-photo-uploader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/types/auth";

export function ProfileSummaryCard({ user }: { user: User }) {
    return (
        <Card>
            <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
                <ProfilePhotoUploader name={user.name} imageUrl={user.image_url} />
                <div className="min-w-0 space-y-1">
                    <h3 className="truncate text-xl font-bold tracking-tight">{user.name}</h3>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="secondary" className="capitalize">
                        <Shield className="mr-1 h-3 w-3" />
                        {user.role_literal || user.role}
                    </Badge>
                    {user.is_verified ? (
                        <Badge variant="outline" className="border-green-500/40 text-green-600 dark:text-green-400">
                            <CheckCircle2 className="mr-1 h-3 w-3" /> Verificado
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="border-amber-500/40 text-amber-600 dark:text-amber-400">
                            <ShieldAlert className="mr-1 h-3 w-3" /> Sin verificar
                        </Badge>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

export function ProfileSkeleton() {
    return (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <Skeleton className="h-[340px] w-full" />
            <div className="space-y-6">
                <Skeleton className="h-[260px] w-full" />
                <Skeleton className="h-[120px] w-full" />
            </div>
        </div>
    );
}
