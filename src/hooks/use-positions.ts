import { useQuery } from '@tanstack/react-query';
import { deviceService } from '@/services/device-service';

export const usePositionHistory = (deviceId: string | null, date: string | null) => {
    return useQuery({
        queryKey: ['position-history', deviceId, date],
        queryFn: () => deviceService.getPositionHistory(deviceId!, date!),
        enabled: !!deviceId && !!date,
    });
};
