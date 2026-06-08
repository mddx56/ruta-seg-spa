import { useQuery } from '@tanstack/react-query';
import { deviceService } from '@/services/device-service';

export const useRouteHistory = (imei: string | null, startTime: string | null, endTime: string | null) => {
    return useQuery({
        queryKey: ['route-history', imei, startTime, endTime],
        queryFn: () => deviceService.getRoute(imei!, startTime!, endTime!),
        enabled: !!imei && !!startTime && !!endTime,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};
