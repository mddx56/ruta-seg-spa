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
  server_time?: string;
  last_seen?: string;
  online?: boolean;
  movement?: string;
  gps?: 'fix' | 'no_fix' | 'clock_adjusted' | 'unknown';
  computed_at?: string;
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
    online?: boolean;
    last_seen?: string;
    movement?: string;
    gps?: CategorizedDevice['gps'];
    computed_at?: string;
  };
}
