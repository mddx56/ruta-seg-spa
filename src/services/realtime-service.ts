import api from './api';
import type { CategorizedDevicesResponse } from '@/types/categorized-device';

export const realtimeService = {
  /**
   * Carga única inicial: trae todos los dispositivos categorizados
   * GET /api/devices/categories
   */
  async getCategorizedDevices(): Promise<CategorizedDevicesResponse> {
    const response = await api.get<{ status: boolean; data: CategorizedDevicesResponse }>(
      'devices/categories'
    );
    return response.data.data;
  },
};
