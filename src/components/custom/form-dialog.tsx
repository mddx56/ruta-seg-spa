import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const SIZES = {
    sm: "sm:max-w-md",
    md: "sm:max-w-2xl",
    lg: "sm:max-w-4xl",
    xl: "sm:max-w-6xl",
} as const;

export type FormDialogSize = keyof typeof SIZES;

interface FormDialogProps {
    title: string;
    description: string;
    isOpen: boolean;
    onClose: () => void;
    children?: ReactNode;
    size?: FormDialogSize;
    /** Con formulario: el `<form>` del cuerpo lleva este `id` y el botón de guardar del pie lo envía. */
    formId?: string;
    submitLabel?: string;
    /** Deshabilita solo el botón de guardar (por ejemplo, mientras falta un dato previo). */
    submitDisabled?: boolean;
    /** Sin formulario (confirmaciones): el botón del pie ejecuta esta función. */
    onConfirm?: () => void;
    confirmLabel?: string;
    loading?: boolean;
    cancelLabel?: string;
    /** Cuerpo sin relleno, para contenido que ocupa todo el ancho (mapas). */
    flush?: boolean;
    destructive?: boolean;
    /** Reemplaza el pie completo (asistentes de varios pasos). Sin formulario ni confirmación, el pie solo trae "Cerrar". */
    footer?: ReactNode;
}

/** El único diálogo de la app: encabezado fijo, solo el cuerpo hace scroll y el pie queda fijo. */
export function FormDialog({
    title,
    description,
    isOpen,
    onClose,
    children,
    size = "sm",
    formId,
    submitLabel,
    submitDisabled,
    onConfirm,
    confirmLabel,
    loading,
    cancelLabel,
    flush,
    destructive,
    footer,
}: FormDialogProps) {
    const hasAction = !!formId || !!onConfirm;
    const variant = destructive ? "destructive" : "default";

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className={cn("flex max-h-[90vh] flex-col gap-0 p-0", SIZES[size])}>
                <DialogHeader className="shrink-0 border-b px-6 py-4 pr-12">
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>

                {children && <div className={cn("min-h-0 flex-1 overflow-y-auto", !flush && "px-6 py-4")}>{children}</div>}

                <DialogFooter className="shrink-0 gap-2 border-t px-6 py-4 sm:space-x-0">
                    {footer ?? (
                        <>
                            <Button type="button" variant="outline" disabled={loading} onClick={onClose}>
                                {cancelLabel ?? (hasAction ? "Cancelar" : "Cerrar")}
                            </Button>
                            {formId && (
                                <Button type="submit" form={formId} disabled={loading || submitDisabled} variant={variant}>
                                    {submitLabel}
                                </Button>
                            )}
                            {!formId && onConfirm && (
                                <Button type="button" disabled={loading || submitDisabled} variant={variant} onClick={onConfirm}>
                                    {confirmLabel ?? "Continuar"}
                                </Button>
                            )}
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
