import { useQuery } from '@tanstack/react-query';
import { deviceService } from '@/services/device-service';

export const useLastPosition = (deviceId: string | null, enabled: boolean = true) => {
    return useQuery({
        queryKey: ['last-position', deviceId],
        queryFn: () => deviceService.getLastPosition(deviceId!),
        enabled: !!deviceId && enabled,
        refetchInterval: 100000,
        refetchOnWindowFocus: false,
    });
};

export const usePositionHistory = (deviceId: string | null, date: string | null) => {
    return useQuery({
        queryKey: ['position-history', deviceId, date],
        queryFn: () => deviceService.getPositionHistory(deviceId!, date!),
        enabled: !!deviceId && !!date,
    });
};
