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

export interface ActivityDay {
    date: string;
    active_vehicles: number;
    distance_km: number;
}

export interface TopVehicle {
    imei: string;
    placa: string;
    distance_km: number;
    max_speed: number;
}

export interface DashboardActivity {
    days: number;
    daily: ActivityDay[];
    top_vehicles: TopVehicle[];
}

export interface DashboardActivityResponse {
    status: boolean;
    message: string;
    data: DashboardActivity;
}

export const dashboardService = {
    /**
     * Get dashboard statistics
     */
    async getStats(): Promise<DashboardStatsResponse> {
        const response = await api.get<DashboardStatsResponse>('dashboard/stats');
        return response.data;
    },

    async getActivity(days: number): Promise<DashboardActivityResponse> {
        const response = await api.get<DashboardActivityResponse>('dashboard/activity', { params: { days } });
        return response.data;
    },
};
