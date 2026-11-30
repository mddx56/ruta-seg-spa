import { useQuery } from "@tanstack/react-query";

import { getPositionCoordinates } from "@/services/position-service";

export const usePositionCoordinates = (imei: string | null, date: string) =>
    useQuery({
        queryKey: ["position-coordinates", imei, date],
        queryFn: () => getPositionCoordinates(imei as string, date),
        enabled: !!imei,
    });
