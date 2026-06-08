import instance from "./api";
import { MakeListResponse, MakeFormValues } from "@/types/makes";

export const getMakes = async () => {
    const response = await instance.get<MakeListResponse>("/makes");
    return response.data;
}

export const createMake = async (data: MakeFormValues) => {
    const response = await instance.post("/makes", data);
    return response.data;
}

export const updateMake = async (id: string, data: MakeFormValues) => {
    const payload = { id, ...data };
    const response = await instance.put(`/makes/${id}`, payload);
    return response.data;
}

export const deleteMake = async (id: string) => {
    const response = await instance.patch(`/makes/${id}/status`);
    return response.data;
}
