import api from './api';
import { AppVersionResponse, CreateAppVersionRequest, UpdateAppVersionRequest } from '@/types/app-version';

export const appVersionService = {
    /**
     * Get the latest app version
     */
    async getLatest(): Promise<AppVersionResponse> {
        const response = await api.get<AppVersionResponse>('app-version/latest');
        return response.data;
    },

    /**
     * Create a new app version
     */
    async create(data: CreateAppVersionRequest): Promise<AppVersionResponse> {
        const response = await api.post<AppVersionResponse>('app-version', data);
        return response.data;
    },

    /**
     * Update an existing app version
     */
    async update(id: number, data: UpdateAppVersionRequest): Promise<AppVersionResponse> {
        const response = await api.put<AppVersionResponse>(`app-version/${id}`, data);
        return response.data;
    },
};
