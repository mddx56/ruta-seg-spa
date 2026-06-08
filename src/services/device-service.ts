import api from './api';
import { DeviceFormValues, DeviceListResponse, DeviceFullResponse, Device, BulkDeviceItem, DeviceExportResponse, BulkOperationResponse } from '@/types/schemas';

export interface DeviceDto {
    imei: string;
    model: string;
    sim_phone_number?: string;
    placa?: string;
    make?: string;
    color?: string;
    year?: number;
    vehicle_id?: string;
    device_type?: string;
}

export interface Position {
    id: number;
    device_id: string;
    server_time: string;
    device_time: string;
    latitude: number;
    longitude: number;
    speed: number;
    course: number;
    attributes: string;
}

export interface HistoryPosition {
    latitude: number;
    longitude: number;
    server_time: string;
    device_time: string;
    speed: number;
    course: number;
    attributes: string;
}

export interface PositionResponse {
    status: boolean;
    message: string;
    data: Position;
}

export interface HistoryResponse {
    status: boolean;
    message: string;
    data: HistoryPosition[];
}

export interface InstalledDevice {
    installation_id: string;
    device: {
        imei: string;
        device_type: string;
    };
    vehicle: {
        id: string;
        placa: string;
        description: string;
        year: number;
        model: string;
        make: string;
    };
    installed_at: string;
    status: boolean;
}

export interface DeviceGroup {
    id: string;
    name: string;
    description: string;
    devices: InstalledDevice[];
    created_at: string;
}

export interface UserDevicesResponse {
    status: boolean;
    message: string;
    data: {
        installed_devices: InstalledDevice[];
        device_groups: DeviceGroup[];
    };
}

export const deviceService = {
    /**
     * Get devices list
     */
    async getDevices(): Promise<DeviceListResponse> {
        const response = await api.get<DeviceListResponse>('devices');
        return response.data;
    },

    async getAllSimple(): Promise<DeviceDto[]> {
        const response = await api.get('devices');
        if (response.data && Array.isArray(response.data.data)) {
            return response.data.data;
        }
        return [];
    },

    async getDevicesSimple(available: boolean = false): Promise<{ imei: string }[]> {
        const response = await api.get('devices/simple', {
            params: { available }
        });
        if (response.data && Array.isArray(response.data.data)) {
            return response.data.data;
        }
        return [];
    },

    async getDevice(imei: string): Promise<Device> {
        const response = await api.get<Device>(`devices/${imei}`);
        return response.data;
    },

    /**
     * Get last known position
     */
    async getLastPosition(deviceId: string): Promise<PositionResponse> {
        const response = await api.get<PositionResponse>('positions/last', {
            params: { imei: deviceId }
        });
        return response.data;
    },

    /**
     * Get position history for a date
     */
    async getPositionHistory(deviceId: string, date: string): Promise<HistoryResponse> {
        const response = await api.get<HistoryResponse>('positions/coordinates', {
            params: {
                imei: deviceId,
                date: date
            }
        });
        return response.data;
    },

    /**
     * Get validated route with events
     */
    async getRoute(imei: string, startTime: string, endTime: string): Promise<import('@/types/route-history').RouteHistoryResponse> {
        const response = await api.get<import('@/types/route-history').RouteHistoryResponse>('positions/route', {
            params: {
                imei,
                start_time: startTime,
                end_time: endTime
            }
        });
        return response.data;
    },

    async createDevice(data: DeviceFormValues): Promise<Device> {
        const payload = {
            imei: data.imei,
            cod_sim: data.cod_sim,
            model: "GT06", // hardcoded default
            sim_phone_number: data.sim_phone_number || null,
            sim_provider: data.sim_provider,
        };
        const response = await api.post<Device>('devices', payload);
        return response.data;
    },

    /**
     * Update a device
     */
    async updateDevice(imei: string, data: Partial<DeviceFormValues>): Promise<Device> {
        const payload: any = {
            ...data,
            imei: imei
        }

        // Convert empty strings to null
        Object.keys(payload).forEach(key => {
            if (payload[key] === "") {
                payload[key] = null;
            }
        });

        const response = await api.put<Device>('devices', payload);
        return response.data;
    },

    /**
     * Delete a device
     */
    async deleteDevice(imei: string): Promise<any> {
        const response = await api.patch(`devices/${imei}/status`);
        return response.data;
    },
    async getUserDevices(userId: string): Promise<UserDevicesResponse['data']> {
        // The endpoint structure provided by user is "get user/UUID/devices"
        // Adjusting path to match typical REST pattern if needed.
        // "get user/26bf5176.../devices" -> /users/:id/devices
        const response = await api.get<UserDevicesResponse>(`user/${userId}/devices`);
        return response.data.data;
    },

    /**
     * Get devices list with pagination, sort and search
     */
    async getDevicesList(params: {
        page?: number;
        limit?: number;
        search?: string;
        sort?: string;
        order?: 'asc' | 'desc';
        status?: boolean;
    }): Promise<any> { // Typing response properly would be better, but 'any' allows flexibility if schema differs slightly. 
        // Cuando se usa search, ignoramos la paginación para obtener todos los resultados
        const queryParams = { ...params };
        if (queryParams.search) {
            delete queryParams.page;
            delete queryParams.limit;
        }

        const response = await api.get('devices/list', { params: queryParams });
        return response.data;
    },

    async getDeviceFull(imei: string): Promise<DeviceFullResponse> {
        const response = await api.get<DeviceFullResponse>(`devices/${imei}/full`);
        return response.data;
    },

    /**
     * Export devices (active only, or all with ?all=true)
     */
    async exportDevices(includeAll: boolean = false): Promise<DeviceExportResponse> {
        const params = includeAll ? { all: true } : {};
        const response = await api.get<DeviceExportResponse>('devices/export', { params });
        return response.data;
    },

    /**
     * Bulk validate devices before import
     */
    async bulkValidate(items: BulkDeviceItem[]): Promise<BulkOperationResponse> {
        const payloadItems = items.map(item => ({ ...item, model: "GT06" }));
        const response = await api.post<BulkOperationResponse>('devices/bulk/validate', { items: payloadItems });
        return response.data;
    },

    /**
     * Bulk import validated devices
     */
    async bulkImport(items: BulkDeviceItem[]): Promise<BulkOperationResponse> {
        const payloadItems = items.map(item => ({ ...item, model: "GT06" }));
        const response = await api.post<BulkOperationResponse>('devices/bulk/import', { items: payloadItems });
        return response.data;
    },
};

