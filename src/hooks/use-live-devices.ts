import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { realtimeService } from "@/services/realtime-service";
import type { CategorizedDevice } from "@/types/categorized-device";

const REFRESH_MS = 30_000;

/** Estado en vivo por IMEI, sin abrir un WebSocket: se refresca cada 30 s. */
export function useLiveDevices() {
    const { data } = useQuery({
        queryKey: ["devices", "categories"],
        queryFn: realtimeService.getCategorizedDevices,
        refetchInterval: REFRESH_MS,
        staleTime: REFRESH_MS,
    });

    return useMemo(() => new Map<string, CategorizedDevice>((data ?? []).map((device) => [device.imei, device])), [data]);
}
