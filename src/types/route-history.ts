export interface RoutePoint {
    latitude: number;
    longitude: number;
    speed: number;
    battery_level: number;
    course: number;
    timestamp: string;
}

export interface TripData {
    distance_km: number;
    max_speed: number;
    avg_speed: number;
    start_address?: string;
    end_address?: string;
    encoded_path?: string;
    path_geojson?: any;
    points?: RoutePoint[];
    start_time: string;
    end_time: string;
    duration: string;
}

export interface StopData {
    latitude: number;
    longitude: number;
    address?: string;
    battery_level: number;
    start_time: string;
    end_time: string;
    duration: string;
}

export interface TimelineEvent {
    type: 'trip' | 'stop' | 'gap';
    start_time: string;
    end_time: string;
    duration: string;
    data: TripData | StopData;
}

export interface RouteHistoryResponse {
    status: boolean;
    message: string;
    data: {
        imei: string;
        date: string;
        total_distance_km: number;
        total_duration: string;
        max_speed: number;
        events: TimelineEvent[];
    };
}
