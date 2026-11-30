import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { InvalidImageError } from "@/lib/image-compression";
import {
    MAX_VEHICLE_PHOTOS,
    deleteVehiclePhoto,
    getVehiclePhotos,
    setPrimaryVehiclePhoto,
    uploadVehiclePhoto,
} from "@/services/photo-service";

const photoError = (error: any) =>
    error instanceof InvalidImageError
        ? error.message
        : error?.response?.data?.error || "No pudimos subir la foto. Inténtalo de nuevo.";

interface VehiclePhotosProps {
    vehicleId: string;
    className?: string;
    readOnly?: boolean;
}

export function VehiclePhotos({ vehicleId, className, readOnly = false }: VehiclePhotosProps) {
    const queryClient = useQueryClient();
    const inputRef = useRef<HTMLInputElement>(null);
    const queryKey = ["vehicle-photos", vehicleId];

    const { data: photos = [], isLoading } = useQuery({
        queryKey,
        queryFn: () => getVehiclePhotos(vehicleId),
    });

    const refresh = () => {
        queryClient.invalidateQueries({ queryKey });
        queryClient.invalidateQueries({ queryKey: ["vehicles"] });
        queryClient.invalidateQueries({ queryKey: ["my-vehicles"] });
    };

    const upload = useMutation({
        mutationFn: (file: File) => uploadVehiclePhoto(vehicleId, file),
        onSuccess: refresh,
        onError: (error) => toast.error(photoError(error)),
    });

    const makePrimary = useMutation({
        mutationFn: (photoId: string) => setPrimaryVehiclePhoto(vehicleId, photoId),
        onSuccess: refresh,
        onError: (error) => toast.error(photoError(error)),
    });

    const remove = useMutation({
        mutationFn: (photoId: string) => deleteVehiclePhoto(vehicleId, photoId),
        onSuccess: refresh,
        onError: (error) => toast.error(photoError(error)),
    });

    const onFiles = (files: FileList | null) => {
        const available = MAX_VEHICLE_PHOTOS - photos.length;
        Array.from(files ?? [])
            .slice(0, available)
            .reduce<Promise<unknown>>(
                (chain, file) => chain.then(() => upload.mutateAsync(file).catch(() => undefined)),
                Promise.resolve(),
            );
        if (inputRef.current) inputRef.current.value = "";
    };

    const canAdd = !readOnly && photos.length < MAX_VEHICLE_PHOTOS;

    return (
        <div className={cn("space-y-3", className)}>
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Fotos</h3>
                <span className="text-xs text-muted-foreground">
                    {photos.length} de {MAX_VEHICLE_PHOTOS}
                </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
                {photos.map((photo) => (
                    <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
                        <img src={photo.thumb_url} alt="Foto del vehículo" className="h-full w-full object-cover" loading="lazy" />
                        {photo.is_primary && (
                            <span className="absolute left-1 top-1 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
                                <Star className="h-3 w-3" /> Principal
                            </span>
                        )}
                        {!readOnly && (
                        <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent p-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                            {!photo.is_primary && (
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="secondary"
                                    className="h-7 w-7"
                                    aria-label="Hacer principal"
                                    disabled={makePrimary.isPending}
                                    onClick={() => makePrimary.mutate(photo.id)}
                                >
                                    <Star className="h-3.5 w-3.5" />
                                </Button>
                            )}
                            <Button
                                type="button"
                                size="icon"
                                variant="secondary"
                                className="h-7 w-7 text-destructive"
                                aria-label="Eliminar foto"
                                disabled={remove.isPending}
                                onClick={() => remove.mutate(photo.id)}
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                        )}
                    </div>
                ))}

                {canAdd && (
                    <button
                        type="button"
                        disabled={upload.isPending || isLoading}
                        onClick={() => inputRef.current?.click()}
                        className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
                    >
                        {upload.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                        {upload.isPending ? "Subiendo…" : "Agregar foto"}
                    </button>
                )}
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => onFiles(event.target.files)}
            />

            {photos.length === 0 && !isLoading && !readOnly && (
                <p className="text-xs text-muted-foreground">
                    Agrega hasta {MAX_VEHICLE_PHOTOS} fotos. La principal se muestra en la tarjeta del vehículo.
                </p>
            )}
        </div>
    );
}
