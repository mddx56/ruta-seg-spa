import api from "@/services/api";
import type { NumberedPosition, PositionsResponse } from "@/types/positions";

export const getPositionCoordinates = async (imei: string, date: string): Promise<NumberedPosition[]> => {
    const response = await api.get<PositionsResponse>("positions/coordinates", { params: { imei, date } });
    if (!response.data.status || !Array.isArray(response.data.data)) {
        throw new Error("Respuesta inesperada del servidor.");
    }
    return response.data.data.map((position, index) => ({ ...position, order: index + 1 }));
};

export interface PositionDevice {
    imei: string;
    plate?: string;
    make?: string;
    model?: string;
}

interface DeviceWithVehicle {
    imei: string;
    active_vehicle?: { placa?: string; model?: { name?: string; make?: { name?: string } } };
}

export const getPositionDevices = async (): Promise<PositionDevice[]> => {
    const response = await api.get<{ data?: DeviceWithVehicle[] }>("devices");
    return (response.data.data ?? []).map(({ imei, active_vehicle: vehicle }) => ({
        imei,
        plate: vehicle?.placa,
        make: vehicle?.model?.make?.name,
        model: vehicle?.model?.name,
    }));
};
