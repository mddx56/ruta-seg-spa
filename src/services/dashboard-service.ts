import api from './api';

export interface DashboardStats {
    total_users: number;
    users_with_installations: number;
    suspended_users: number;
    total_devices: number;
    devices_with_installation: number;
    devices_without_installation: number;
    total_vehicles: number;
    total_groups: number;
}

export interface DashboardStatsResponse {
    status: boolean;
    message: string;
    data: DashboardStats;
}

export const dashboardService = {
    /**
     * Get dashboard statistics
     */
    async getStats(): Promise<DashboardStatsResponse> {
        const response = await api.get<DashboardStatsResponse>('dashboard/stats');
        return response.data;
    },
};
