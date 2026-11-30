import instance from "./api";
import { Vehicle, VehicleListResponse, VehicleFormValues, VehicleResponse } from "@/types/vehicles";

export interface GetVehiclesParams {
    page?: number;
    perPage?: number;
    search?: string;
    sort?: string;
    order?: 'asc' | 'desc';
    includes?: string;
    vehicleTypeId?: string;
    makeId?: string;
    hasGps?: boolean;
}

export const getVehicles = async (params: GetVehiclesParams = {}) => {
    const response = await instance.get<VehicleListResponse>('/vehicles', {
        params: {
            page: params.page,
            per_page: params.perPage,
            search: params.search || undefined,
            sort: params.sort,
            order: params.order,
            includes: params.includes,
            vehicle_type_id: params.vehicleTypeId,
            make_id: params.makeId,
            has_gps: params.hasGps === undefined ? undefined : String(params.hasGps),
        },
    });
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

export interface MyVehiclesResponse {
    status: boolean;
    message: string;
    data: Vehicle[];
}

export const getMyVehicles = async () => {
    const response = await instance.get<MyVehiclesResponse>("/vehicles/my");
    return response.data;
}
