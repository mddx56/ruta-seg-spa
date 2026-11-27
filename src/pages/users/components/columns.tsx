import { ColumnDef } from "@tanstack/react-table";
import { User } from "@/types/schemas";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, CheckCircle2, XCircle, ShieldCheck, ShieldAlert, Mail, Phone, Calendar, KeyRound, Ban, Copy, Power } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { isAdminRole } from "@/lib/roles";

export const columns = (
    onEdit: (user: User) => void,
    onDelete: (user: User) => void,
    opts?: {
        isAdmin?: boolean;
        onToggleBlocked?: (user: User, next: boolean) => void;
        isBlocking?: (userId: string) => boolean;
        onResetPassword?: (user: User) => void;
    }
): ColumnDef<User>[] => [
        {
            accessorKey: "name",
            header: "Usuario",
            cell: ({ row }) => {
                const user = row.original;
                const isTruncated = user.name.length > 22;
                const truncatedName = isTruncated ? user.name.substring(0, 22) + "..." : user.name;

                const content = (
                    <span className="font-semibold text-sm leading-tight text-foreground/90 cursor-default">
                        {truncatedName}
                    </span>
                );

                return (
                    <div className="flex flex-col min-w-[150px]">
                        {isTruncated ? (
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        {content}
                                    </TooltipTrigger>
                                    <TooltipContent side="top">
                                        {user.name}
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        ) : content}
                        <span className="text-[10px] font-medium text-muted-foreground/70 uppercase tracking-tighter">
                            @{user.username || user.id.slice(0, 8)}
                        </span>
                    </div>
                );
            },
        },
        {
            id: "contact",
            header: () => <div className="text-center">Contacto</div>,
            cell: ({ row }) => {
                const user = row.original;
                const email = user.email as string;
                const phone = user.telp_number as string;
                const isEmailTruncated = email.length > 22;
                const truncatedEmail = isEmailTruncated ? email.substring(0, 22) + "..." : email;

                return (
                    <div className="flex flex-col gap-0.5 items-center justify-center">
                        <div className="flex items-center text-[11px] font-medium text-foreground/80">
                            <Phone size={10} className="mr-1.5 shrink-0 opacity-40 text-muted-foreground" />
                            {phone || "Sin teléfono"}
                        </div>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex items-center text-[10px] text-muted-foreground transition-colors hover:text-foreground cursor-default">
                                        <Mail size={10} className="mr-1.5 shrink-0 opacity-40" />
                                        <span className="truncate italic lowercase">{truncatedEmail}</span>
                                    </div>
                                </TooltipTrigger>
                                {isEmailTruncated && (
                                    <TooltipContent side="top">
                                        {email}
                                    </TooltipContent>
                                )}
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                );
            },
        },
        {
            accessorKey: "role",
            header: () => <div className="text-center">Rol</div>,
            cell: ({ row }) => {
                const role = row.getValue("role") as string;
                const label = row.original.role_literal || role;

                return (
                    <div className="flex justify-center">
                        {isAdminRole(role) ? (
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-none">
                                {label}
                            </Badge>
                        ) : (role === "installer" || role === "instalador") ? (
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-none">
                                {label}
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-none">
                                {label}
                            </Badge>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: "is_verified",
            header: () => <div className="text-center">Verif.</div>,
            cell: ({ row }) => (
                <div className="flex justify-center">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                {row.getValue("is_verified") ? (
                                    <CheckCircle2 size={16} className="text-green-600" />
                                ) : (
                                    <XCircle size={16} className="text-muted-foreground/30" />
                                )}
                            </TooltipTrigger>
                            <TooltipContent>
                                {row.getValue("is_verified") ? "Verificado" : "Pendiente"}
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            ),
        },
        ...(opts?.isAdmin
            ? ([
                {
                    id: "blocked",
                    header: () => <div className="text-center">Estado</div>,
                    cell: ({ row }) => {
                        const user = row.original;
                        const raw = (user as any).is_blocked;
                        const isBlocked = raw === true || raw === 1 || raw === "1";
                        return (
                            <div className="flex justify-center">
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            {isBlocked ? (
                                                <ShieldAlert size={16} className="text-destructive" />
                                            ) : (
                                                <ShieldCheck size={16} className="text-green-500" />
                                            )}
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            {isBlocked ? "Usuario Bloqueado" : "Usuario Activo"}
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </div>
                        );
                    },
                },
                {
                    accessorKey: "created_at",
                    header: () => <div className="text-center">Registro</div>,
                    cell: ({ row }) => {
                        const dateString = (row.original as any).created_at;
                        if (!dateString) return "-";
                        const date = new Date(dateString);
                        return (
                            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-foreground/80 whitespace-nowrap px-2">
                                <Calendar size={13} className="text-muted-foreground/40 shrink-0" />
                                <span>
                                    {format(date, "dd/MM/yyyy", { locale: es })}
                                    <span className="ml-1.5 text-muted-foreground font-normal">
                                        {format(date, "HH:mm", { locale: es })}
                                    </span>
                                </span>
                            </div>
                        );
                    }
                }
            ] as ColumnDef<User>[])
            : []),
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const user = row.original;

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuItem
                                onClick={() => navigator.clipboard.writeText(user.id)}
                            >
                                <Copy className="mr-2 h-4 w-4" /> Copiar ID
                            </DropdownMenuItem>
                            {opts?.isAdmin && (
                                <DropdownMenuItem onClick={() => opts?.onResetPassword?.(user)}>
                                    <KeyRound className="mr-2 h-4 w-4" /> Resetear contraseña
                                </DropdownMenuItem>
                            )}
                            {opts?.isAdmin && (() => {
                                const raw = (user as any).is_blocked;
                                const isBlocked = raw === true || raw === 1 || raw === "1";
                                const isBusy = opts?.isBlocking?.(user.id) ?? false;
                                return (
                                    <DropdownMenuItem
                                        disabled={isBusy}
                                        onClick={() => opts?.onToggleBlocked?.(user, !isBlocked)}
                                    >
                                        <Ban className="mr-2 h-4 w-4" />
                                        {isBusy
                                            ? "Procesando..."
                                            : isBlocked
                                                ? "Desbloquear"
                                                : "Bloquear"}
                                    </DropdownMenuItem>
                                );
                            })()}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onEdit(user)}>
                                <Pencil className="mr-2 h-4 w-4" /> Editar
                            </DropdownMenuItem>
                            {opts?.isAdmin && (
                                <DropdownMenuItem onClick={() => onDelete(user)} className={user.status !== false ? "text-red-600" : "text-green-600"}>
                                    <Power className="mr-2 h-4 w-4" /> {user.status !== false ? "Deshabilitar" : "Habilitar"}
                                </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];
