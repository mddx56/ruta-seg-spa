import instance from "./api";
import { VehicleListResponse, VehicleFormValues, VehicleResponse } from "@/types/vehicles";

export interface GetVehiclesParams {
    page?: number;
    limit?: number;
    sort?: string;
    order?: 'asc' | 'desc';
    includes?: string;
}

export const getVehicles = async (params: GetVehiclesParams = {}) => {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.sort) queryParams.append('sort', params.sort);
    if (params.order) queryParams.append('order', params.order);
    if (params.includes) queryParams.append('includes', params.includes);

    const response = await instance.get<VehicleListResponse>(`/vehicles?${queryParams.toString()}`);
    return response.data;
}

export const createVehicle = async (data: VehicleFormValues) => {
    // El backend ya usa `chasis`, enviamos tal cual
    const response = await instance.post("/vehicles", data);
    return response.data;
}

export const updateVehicle = async (id: string, data: VehicleFormValues) => {
    const payload = { id, ...data };
    const response = await instance.put(`/vehicles/${id}`, payload);
    return response.data;
}

export const deleteVehicle = async (id: string) => {
    const response = await instance.patch(`/vehicles/${id}/status`);
    return response.data;
}

export interface VehicleSimple {
    id: string;
    placa: string;
    model_name: string;
    make_name: string;
}

export interface VehicleSimpleResponse {
    status: boolean;
    message: string;
    data: VehicleSimple[];
}

export const getVehiclesSimple = async (available: boolean = false) => {
    const response = await instance.get<VehicleSimpleResponse>(`/vehicles/simple`, {
        params: { available }
    });
    return response.data;
}

export const getVehicleById = async (id: string) => {
    const response = await instance.get<VehicleResponse>(`/vehicles/${id}`);
    return response.data;
}

export const getVehicleByChassis = async (chassis: string) => {
    const response = await instance.get(`/vehicles/by-chassis/${chassis}`);
    return response.data;
}
