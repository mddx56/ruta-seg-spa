import imageCompression from "browser-image-compression";

const WEBP = "image/webp";

export const PHOTO_MAX_SIDE = 1280;
export const PHOTO_MAX_MB = 0.45;
export const THUMB_MAX_SIDE = 320;
export const THUMB_MAX_MB = 0.08;

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export class InvalidImageError extends Error {}

export function assertImage(file: File) {
    if (!file.type.startsWith("image/") || (file.type && !ACCEPTED_TYPES.includes(file.type))) {
        throw new InvalidImageError("Elige una foto en formato JPG, PNG o WebP.");
    }
}

function toWebp(file: File, maxSide: number, maxMegabytes: number): Promise<File> {
    return imageCompression(file, {
        maxWidthOrHeight: maxSide,
        maxSizeMB: maxMegabytes,
        fileType: WEBP,
        initialQuality: 0.8,
        useWebWorker: true,
        alwaysKeepResolution: false,
    });
}

export interface CompressedPhoto {
    photo: File;
    thumb: File;
}

export async function compressVehiclePhoto(file: File): Promise<CompressedPhoto> {
    assertImage(file);
    const [photo, thumb] = await Promise.all([
        toWebp(file, PHOTO_MAX_SIDE, PHOTO_MAX_MB),
        toWebp(file, THUMB_MAX_SIDE, THUMB_MAX_MB),
    ]);
    return { photo, thumb };
}

export const IMAGE_CONTENT_TYPE = WEBP;
