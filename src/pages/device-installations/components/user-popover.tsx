import React from "react";
import { useQuery } from "@tanstack/react-query";
import { userService } from "@/services/user-service";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Mail, Phone, Shield, User as UserIcon, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UserPopoverProps {
    userId: string;
    userName: string;
}

export const UserPopover: React.FC<UserPopoverProps> = ({ userId, userName }) => {
    const { data: user, isLoading, error } = useQuery({
        queryKey: ["user-detail", userId],
        queryFn: () => userService.getUserById(userId),
        enabled: !!userId,
    });

    return (
        <Popover>
            <PopoverTrigger asChild>
                <span className="cursor-pointer font-medium hover:underline text-foreground decoration-muted-foreground underline-offset-4">
                    {userName}
                </span>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4 shadow-xl border-border/40 bg-background/95 backdrop-blur-md" align="start">
                {isLoading ? (
                    <div className="flex items-start space-x-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2 flex-1 pt-1">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                    </div>
                ) : error ? (
                    <div className="text-sm text-muted-foreground">No se pudo cargar la información.</div>
                ) : (
                    <div className="flex gap-4">
                        <Avatar className="h-10 w-10 border border-border/40">
                            <AvatarImage src={user?.image_url} alt={user?.name} className="object-cover" />
                            <AvatarFallback className="bg-transparent text-muted-foreground">
                                <UserIcon className="h-4 w-4" />
                            </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex flex-col space-y-3 flex-1 overflow-hidden">
                            <div>
                                <h4 className="text-sm font-medium leading-none text-foreground truncate">{user?.name || userName}</h4>
                                <p className="text-xs text-muted-foreground mt-1 truncate">@{user?.username || userId.slice(0, 8)}</p>
                            </div>
                            
                            <div className="flex flex-col gap-2 pt-2 border-t border-border/40 text-xs">
                                {user?.email && (
                                    <div className="flex items-center text-muted-foreground gap-2">
                                        <Mail className="h-3.5 w-3.5 shrink-0" />
                                        <span className="truncate">{user.email}</span>
                                    </div>
                                )}
                                {user?.telp_number && (
                                    <div className="flex items-center text-muted-foreground gap-2">
                                        <Phone className="h-3.5 w-3.5 shrink-0" />
                                        <span className="truncate">{user.telp_number}</span>
                                    </div>
                                )}
                                <div className="flex items-center text-muted-foreground gap-2">
                                    <Shield className="h-3.5 w-3.5 shrink-0" />
                                    <span className="capitalize truncate">{user?.role_literal || user?.role || "Usuario"}</span>
                                </div>
                            </div>

                            {user?.is_blocked && (
                                <div className="pt-1 flex items-center gap-1.5 text-xs font-medium text-destructive">
                                    <XCircle className="h-3.5 w-3.5" /> Bloqueado
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
};

