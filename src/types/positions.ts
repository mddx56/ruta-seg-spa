export interface PositionEntry {
    latitude: number;
    longitude: number;
    server_time: string;
    device_time: string;
    speed: number;
    course: number;
    battery: number;
    ignition: boolean;
    satellites: number;
}

export interface NumberedPosition extends PositionEntry {
    order: number;
}

export interface PositionsResponse {
    status: boolean;
    data: PositionEntry[];
}
