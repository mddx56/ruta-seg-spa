import { Camera, Eye, Loader2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";

import { FormDialog } from "@/components/custom/form-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AvatarCropDialog } from "@/components/photos/avatar-crop-dialog";
import { useProfilePhoto } from "@/hooks/use-profile-photo";
import { getErrorMessage } from "@/lib/api-error";
import { InvalidImageError, assertImage } from "@/lib/image-compression";

export const initialsOf = (name: string) =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

interface ProfilePhotoUploaderProps {
    name: string;
    imageUrl?: string;
}

export function ProfilePhotoUploader({ name, imageUrl }: ProfilePhotoUploaderProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [viewerOpen, setViewerOpen] = useState(false);
    const [pendingSource, setPendingSource] = useState<string | null>(null);
    const { upload, remove, busy } = useProfilePhoto();

    useEffect(() => () => {
        if (pendingSource) URL.revokeObjectURL(pendingSource);
    }, [pendingSource]);

    const pickFile = (file: File) => {
        try {
            assertImage(file);
            setPendingSource(URL.createObjectURL(file));
        } catch (error) {
            toast.error(getErrorMessage(error, (error as Error).message));
        }
    };

    const confirmCrop = (avatar: File) => upload.mutate(avatar, { onSuccess: () => setPendingSource(null) });

    return (
        <div className="relative">
            <button
                type="button"
                disabled={!imageUrl}
                onClick={() => setViewerOpen(true)}
                className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
                aria-label={imageUrl ? "Ver foto de perfil" : "Sin foto de perfil"}
            >
                <Avatar className="h-32 w-32 ring-2 ring-primary/10 ring-offset-2 ring-offset-background">
                    <AvatarImage src={imageUrl} alt={name} className="object-cover" />
                    <AvatarFallback className="text-3xl">{initialsOf(name)}</AvatarFallback>
                </Avatar>
            </button>

            {busy && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70">
                    <Loader2 className="h-6 w-6 animate-spin" />
                </div>
            )}

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        type="button"
                        size="icon"
                        variant="secondary"
                        disabled={busy}
                        className="absolute bottom-0 right-0 h-9 w-9 rounded-full border shadow"
                        aria-label="Opciones de la foto"
                    >
                        <Camera className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {imageUrl && (
                        <DropdownMenuItem onClick={() => setViewerOpen(true)}>
                            <Eye className="mr-2 h-4 w-4" /> Ver foto
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => inputRef.current?.click()}>
                        <Camera className="mr-2 h-4 w-4" /> {imageUrl ? "Cambiar foto" : "Subir foto"}
                    </DropdownMenuItem>
                    {imageUrl && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => remove.mutate()} className="text-destructive focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" /> Quitar foto
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) pickFile(file);
                    event.target.value = "";
                }}
            />

            <AvatarCropDialog
                source={pendingSource}
                loading={upload.isPending}
                onClose={() => setPendingSource(null)}
                onConfirm={confirmCrop}
                onError={(error) => toast.error(error instanceof InvalidImageError ? error.message : getErrorMessage(error))}
            />

            <FormDialog title="Foto de perfil" description={name} isOpen={viewerOpen} onClose={() => setViewerOpen(false)} size="md" flush>
                {imageUrl && <img src={imageUrl} alt={name} className="mx-auto max-h-[65vh] w-full object-contain" />}
            </FormDialog>
        </div>
    );
}
