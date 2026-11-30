import instance from "./api";
import { ModelListResponse, ModelFormValues } from "@/types/models";
import { setModelColors } from "./catalog-service";

export interface ModelFilter {
    vehicleTypeId?: string;
    makeId?: string;
}

export const getModels = async (filter: ModelFilter = {}) => {
    const response = await instance.get<ModelListResponse>("/models", {
        params: { vehicle_type_id: filter.vehicleTypeId, make_id: filter.makeId },
    });
    return response.data;
}

function toPayload(data: ModelFormValues) {
    const { color_ids, ...payload } = data;
    return { colorIds: color_ids, payload };
}

export const createModel = async (data: ModelFormValues) => {
    const { colorIds, payload } = toPayload(data);
    const response = await instance.post("/models", payload);
    if (colorIds?.length) await setModelColors(response.data.data.id, colorIds);
    return response.data;
}

export const updateModel = async (id: string, data: ModelFormValues) => {
    const { colorIds, payload } = toPayload(data);
    const response = await instance.put(`/models/${id}`, { id, ...payload });
    if (colorIds) await setModelColors(id, colorIds);
    return response.data;
}

export const deleteModel = async (id: string) => {
    const response = await instance.patch(`/models/${id}/status`);
    return response.data;
}
