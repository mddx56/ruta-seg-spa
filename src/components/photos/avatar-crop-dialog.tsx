import { useState } from "react";
import Cropper from "react-easy-crop";
import { ZoomIn, ZoomOut } from "lucide-react";

import { FormDialog } from "@/components/custom/form-dialog";
import { Slider } from "@/components/ui/slider";
import { cropAvatar, type CropArea } from "@/lib/crop-image";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const FORM_ID = "avatar-crop-form";

interface AvatarCropDialogProps {
    /** URL local de la foto elegida; sin ella el diálogo está cerrado. */
    source: string | null;
    loading: boolean;
    onClose: () => void;
    onConfirm: (avatar: File) => void;
    onError: (error: unknown) => void;
}

export function AvatarCropDialog({ source, loading, onClose, onConfirm, onError }: AvatarCropDialogProps) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(MIN_ZOOM);
    const [area, setArea] = useState<CropArea | null>(null);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!source || !area) return;
        try {
            onConfirm(await cropAvatar(source, area));
        } catch (error) {
            onError(error);
        }
    };

    return (
        <FormDialog
            title="Ajusta tu foto"
            description="Arrastra para encuadrar y usa el control para acercar."
            isOpen={!!source}
            onClose={onClose}
            formId={FORM_ID}
            submitLabel="Guardar foto"
            loading={loading}
            flush
        >
            <form id={FORM_ID} onSubmit={submit}>
                <div className="relative h-72 bg-black sm:h-80">
                    {source && (
                        <Cropper
                            image={source}
                            crop={crop}
                            zoom={zoom}
                            minZoom={MIN_ZOOM}
                            maxZoom={MAX_ZOOM}
                            aspect={1}
                            cropShape="round"
                            showGrid={false}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={(_, pixels) => setArea(pixels)}
                        />
                    )}
                </div>
                <div className="flex items-center gap-3 px-6 py-4">
                    <ZoomOut className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <Slider min={MIN_ZOOM} max={MAX_ZOOM} step={0.01} value={[zoom]} onValueChange={([value]) => setZoom(value)} aria-label="Zoom" />
                    <ZoomIn className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
            </form>
        </FormDialog>
    );
}
