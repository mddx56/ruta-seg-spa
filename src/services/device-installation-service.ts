import { apiClient } from '@/services/api-client';
import type { DeviceInstallationFormValues, DeviceUninstallFormValues } from '@/types/schemas';
import type { DeviceInstallation, HistoryScope, InstallationHistoryItem, InstallationReportRow, InstallationStatus } from '@/types/installations';

export interface InstallationListParams {
    page?: number;
    perPage?: number;
    search?: string;
    status?: InstallationStatus;
}

export const deviceInstallationService = {
    listInstallations: ({ page, perPage, search, status }: InstallationListParams = {}) =>
        apiClient.paginated<DeviceInstallation>('/device-installations', {
            params: { page, per_page: perPage, search, status },
        }),

    getActiveReport: () => apiClient.get<InstallationReportRow[]>('/device-installations/report'),

    getHistory: (scope: HistoryScope) =>
        apiClient.get<InstallationHistoryItem[]>('/device-installations/history', {
            params: 'imei' in scope ? { imei: scope.imei } : { vehicle_id: scope.vehicleId },
        }),

    createInstallation: (data: DeviceInstallationFormValues) => apiClient.post<unknown>('/device-installations', data),

    uninstallDevice: (installationId: string, data: DeviceUninstallFormValues) =>
        apiClient.put<unknown>(`/device-installations/${installationId}/uninstall`, data),
};
