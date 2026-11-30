import type { DeviceDto } from '@/services/device-service';
import type { CategorizedDevice } from '@/types/categorized-device';

export function toDeviceDto(device: CategorizedDevice): DeviceDto {
  return {
    imei: device.imei,
    model: device.model || '',
    make: device.make || '',
    color: device.color || '',
    placa: device.placa,
  };
}
