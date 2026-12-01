import instance from "./api";
import { VehicleTypeListResponse, TypeVehicleFormValues } from '@/types/schemas';

/** Los campos de presentación son opcionales: quien solo conoce el nombre y el código también puede crear un tipo. */
export type TypeVehicleWriteValues = Pick<TypeVehicleFormValues, 'name'> & Partial<TypeVehicleFormValues>;

export const getVehicleTypes = async () => {
    const response = await instance.get<VehicleTypeListResponse>("/vehicle-types");
    return response.data;
}

export const createVehicleType = async (data: TypeVehicleWriteValues) => {
    const response = await instance.post("/vehicle-types", data);
    return response.data;
}

export const updateVehicleType = async (id: string, data: TypeVehicleWriteValues) => {
    const payload = { id, ...data };
    const response = await instance.put(`/vehicle-types/${id}`, payload);
    return response.data;
}

export const deleteVehicleType = async (id: string) => {
    const response = await instance.patch(`/vehicle-types/${id}/status`);
    return response.data;
}
