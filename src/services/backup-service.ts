import api from './api';

export const backupService = {
    /**
     * Generate and download full database backup
     */
    async downloadFullBackup(): Promise<Blob> {
        const response = await api.get('backup', {
            responseType: 'blob',
        });
        return response.data;
    },

    /**
     * Generate and download schema-only backup
     */
    async downloadSchemaBackup(): Promise<Blob> {
        const response = await api.get('backup', {
            params: { type: 'schema' },
            responseType: 'blob',
        });
        return response.data;
    },
};
