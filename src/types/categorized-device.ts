// Tipos para el endpoint GET /api/devices/categories
export interface CategorizedDevice {
  imei: string;
  placa: string;
  make: string;
  model: string;
  color: string;
  latitude: number;
  longitude: number;
  speed: number;
  course: number;
  device_time: string;
  category: 'live' | 'idling' | 'parked' | 'offline';
  battery: number;
  ignition?: boolean;
}

export type CategorizedDevicesResponse = CategorizedDevice[];

// Evento que llega por WebSocket
export interface DeviceSocketEvent {
  event: 'DEVICE_UPDATED';
  data: {
    imei: string;
    latitude: number;
    longitude: number;
    speed: number;
    course: number;
    device_time: string;
    server_time: string;
    battery?: number;
    ignition?: boolean;
    satellites?: number;
    category: 'live' | 'idling' | 'parked' | 'offline';
  };
}
