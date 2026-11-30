import instance from "./api";
import type { Color, Subtype } from "@/types/models";

interface ApiResponse<T> {
    status: boolean;
    message: string;
    data: T;
}

export interface ModelColors {
    restricted: boolean;
    colors: Color[];
}

export const getSubtypes = async (vehicleTypeId?: string) => {
    const response = await instance.get<ApiResponse<Subtype[]>>("/vehicle-subtypes", {
        params: vehicleTypeId ? { vehicle_type_id: vehicleTypeId } : undefined,
    });
    return response.data;
};

export const createSubtype = async (data: { name: string; vehicle_type_id: string }) => {
    const response = await instance.post<ApiResponse<Subtype>>("/vehicle-subtypes", data);
    return response.data;
};

export const updateSubtype = async (id: string, data: { name: string; vehicle_type_id: string }) => {
    const response = await instance.put<ApiResponse<Subtype>>(`/vehicle-subtypes/${id}`, { id, ...data });
    return response.data;
};

export const deleteSubtype = async (id: string) => {
    const response = await instance.patch(`/vehicle-subtypes/${id}/status`);
    return response.data;
};

export const getColors = async () => {
    const response = await instance.get<ApiResponse<Color[]>>("/colors");
    return response.data;
};

export const getModelColors = async (modelId: string) => {
    const response = await instance.get<ApiResponse<ModelColors>>(`/models/${modelId}/colors`);
    return response.data;
};

export const setModelColors = async (modelId: string, colorIds: string[]) => {
    const response = await instance.put(`/models/${modelId}/colors`, { color_ids: colorIds });
    return response.data;
};

export interface ColorInput {
    name: string;
    hex?: string;
}

export const createColor = async (data: ColorInput) => {
    const response = await instance.post<ApiResponse<Color>>("/colors", data);
    return response.data;
};

export const updateColor = async (id: string, data: ColorInput) => {
    const response = await instance.put<ApiResponse<Color>>(`/colors/${id}`, { id, ...data });
    return response.data;
};

export const deleteColor = async (id: string) => {
    const response = await instance.patch(`/colors/${id}/status`);
    return response.data;
};
