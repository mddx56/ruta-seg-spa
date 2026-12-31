import api from './api';
import type { CategorizedDevicesResponse } from '@/types/categorized-device';

// Sin límite, una consulta colgada nunca activa el aviso de reconexión.
const DEVICES_TIMEOUT_MS = 15_000;

export const realtimeService = {
  /**
   * Carga única inicial: trae todos los dispositivos categorizados
   * GET /api/devices/categories
   */
  async getCategorizedDevices(): Promise<CategorizedDevicesResponse> {
    const response = await api.get<{ status: boolean; data: CategorizedDevicesResponse }>(
      'devices/categories',
      { timeout: DEVICES_TIMEOUT_MS }
    );
    return response.data.data;
  },
};
