import instance from "./api";
import { VehicleTypeListResponse, TypeVehicleFormValues } from '@/types/schemas';

export const getVehicleTypes = async () => {
    const response = await instance.get<VehicleTypeListResponse>("/vehicle-types");
    return response.data;
}

export const createVehicleType = async (data: TypeVehicleFormValues) => {
    const response = await instance.post("/vehicle-types", data);
    return response.data;
}

export const updateVehicleType = async (id: string, data: TypeVehicleFormValues) => {
    const payload = { id, ...data };
    const response = await instance.put(`/vehicle-types/${id}`, payload);
    return response.data;
}

export const deleteVehicleType = async (id: string) => {
    const response = await instance.patch(`/vehicle-types/${id}/status`);
    return response.data;
}
