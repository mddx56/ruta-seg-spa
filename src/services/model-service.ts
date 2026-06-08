import instance from "./api";
import { ModelListResponse, ModelFormValues } from "@/types/models";

export const getModels = async () => {
    const response = await instance.get<ModelListResponse>("/models");
    return response.data;
}

export const createModel = async (data: ModelFormValues) => {
    const response = await instance.post("/models", data);
    return response.data;
}

export const updateModel = async (id: string, data: ModelFormValues) => {
    const payload = { id, ...data };
    const response = await instance.put(`/models/${id}`, payload);
    return response.data;
}

export const deleteModel = async (id: string) => {
    const response = await instance.patch(`/models/${id}/status`);
    return response.data;
}
