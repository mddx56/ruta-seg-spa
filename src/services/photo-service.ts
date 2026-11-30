import axios from "axios";
import instance from "./api";
import {
    compressVehiclePhoto,
    IMAGE_CONTENT_TYPE,
} from "@/lib/image-compression";

interface ApiResponse<T> {
    status: boolean;
    message: string;
    data: T;
}

export interface VehiclePhoto {
    id: string;
    url: string;
    thumb_url: string;
    is_primary: boolean;
    created_at: string;
}

interface SignedUpload {
    upload_url: string;
    key: string;
}

interface VehicleUploadUrls {
    photo: SignedUpload;
    thumb: SignedUpload;
}

export const MAX_VEHICLE_PHOTOS = 3;

async function putToStorage(url: string, file: File) {
    await axios.put(url, file, { headers: { "Content-Type": IMAGE_CONTENT_TYPE } });
}

export const getVehiclePhotos = async (vehicleId: string) => {
    const response = await instance.get<ApiResponse<VehiclePhoto[]>>(`/vehicles/${vehicleId}/photos`);
    return response.data.data;
};

export const uploadVehiclePhoto = async (vehicleId: string, file: File) => {
    const { photo, thumb } = await compressVehiclePhoto(file);

    const signed = await instance.post<ApiResponse<VehicleUploadUrls>>(`/vehicles/${vehicleId}/photos/upload-url`, {
        content_type: IMAGE_CONTENT_TYPE,
        size: photo.size,
        thumb_size: thumb.size,
    });
    const { photo: photoTarget, thumb: thumbTarget } = signed.data.data;

    await Promise.all([putToStorage(photoTarget.upload_url, photo), putToStorage(thumbTarget.upload_url, thumb)]);

    const registered = await instance.post<ApiResponse<VehiclePhoto>>(`/vehicles/${vehicleId}/photos`, {
        key: photoTarget.key,
        thumb_key: thumbTarget.key,
    });
    return registered.data.data;
};

export const setPrimaryVehiclePhoto = async (vehicleId: string, photoId: string) => {
    await instance.patch(`/vehicles/${vehicleId}/photos/${photoId}/primary`);
};

export const deleteVehiclePhoto = async (vehicleId: string, photoId: string) => {
    await instance.delete(`/vehicles/${vehicleId}/photos/${photoId}`);
};

export const uploadProfilePhoto = async (avatar: File) => {
    const signed = await instance.post<ApiResponse<SignedUpload>>("/user/me/photo/upload-url", {
        content_type: IMAGE_CONTENT_TYPE,
        size: avatar.size,
    });
    const { upload_url, key } = signed.data.data;

    await putToStorage(upload_url, avatar);

    const saved = await instance.put<ApiResponse<{ image_url: string }>>("/user/me/photo", { key });
    return saved.data.data.image_url;
};

export const removeProfilePhoto = async () => {
    await instance.delete("/user/me/photo");
};

export interface VehicleHistoryEntry {
    id: string;
    actor_role: string;
    action: string;
    change: { before?: Record<string, unknown>; after?: Record<string, unknown> };
    created_at: string;
}

export const getVehicleHistory = async (vehicleId: string) => {
    const response = await instance.get<ApiResponse<VehicleHistoryEntry[]>>(`/vehicles/${vehicleId}/history`);
    return response.data.data;
};
