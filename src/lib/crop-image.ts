import { IMAGE_CONTENT_TYPE, InvalidImageError } from "@/lib/image-compression";

export interface CropArea {
    x: number;
    y: number;
    width: number;
    height: number;
}

export const AVATAR_SIZE = 512;
export const AVATAR_MAX_BYTES = 280 * 1024;
const QUALITY_STEPS = [0.92, 0.85, 0.78, 0.7, 0.6];

function loadImage(source: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new InvalidImageError("No pudimos leer la imagen. Prueba con otra."));
        image.src = source;
    });
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, IMAGE_CONTENT_TYPE, quality));
}

/** Recorta el área elegida a un cuadrado nítido; solo baja la calidad si no cabe en el límite. */
export async function cropAvatar(source: string, area: CropArea): Promise<File> {
    const image = await loadImage(source);
    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;

    const context = canvas.getContext("2d");
    if (!context) throw new InvalidImageError("Tu navegador no puede procesar la imagen.");
    context.imageSmoothingQuality = "high";
    context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

    for (const quality of QUALITY_STEPS) {
        const blob = await toBlob(canvas, quality);
        if (blob && blob.size <= AVATAR_MAX_BYTES) return new File([blob], "avatar.webp", { type: IMAGE_CONTENT_TYPE });
    }
    throw new InvalidImageError("La foto pesa demasiado incluso recortada. Prueba con otra.");
}
