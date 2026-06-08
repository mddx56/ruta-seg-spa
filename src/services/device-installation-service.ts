import api from './api';
import { DeviceInstallationFormValues, DeviceInstallationListResponse, DeviceUninstallFormValues } from '@/types/schemas';

export const deviceInstallationService = {
    /**
     * Get all device installations with pagination
     */
    async getInstallations(page: number = 1, perPage: number = 10): Promise<DeviceInstallationListResponse> {
        const response = await api.get<DeviceInstallationListResponse>(`device-installations?page=${page}&per_page=${perPage}`);
        return response.data;
    },

    /**
     * Get installations by device ID (IMEI)
     */
    async getInstallationsByDevice(deviceId: string): Promise<DeviceInstallationListResponse> {
        const response = await api.get<DeviceInstallationListResponse>('device-installations/device', {
            params: { device_id: deviceId }
        });
        return response.data;
    },

    /**
     * Get installations by vehicle ID
     */
    async getInstallationsByVehicle(vehicleId: string): Promise<DeviceInstallationListResponse> {
        const response = await api.get<DeviceInstallationListResponse>('device-installations/vehicle', {
            params: { vehicle_id: vehicleId }
        });
        return response.data;
    },

    /**
     * Create a new device installation
     */
    async createInstallation(data: DeviceInstallationFormValues): Promise<any> {
        const response = await api.post('device-installations', data);
        return response.data;
    },

    /**
     * Uninstall a device
     */
    async uninstallDevice(installationId: string, data: DeviceUninstallFormValues): Promise<any> {
        const response = await api.put(`device-installations/${installationId}/uninstall`, data);
        return response.data;
    }
};
