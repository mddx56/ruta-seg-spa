import { useMemo } from "react";
import { useRealtimeDevices } from "@/hooks/use-realtime-devices";
import { useRealtimeStore } from "@/stores/realtime-store";

/** Estado en vivo por IMEI. */
export function useLiveDevices() {
    useRealtimeDevices();
    const all = useRealtimeStore((state) => state.all);

    return useMemo(() => new Map(all.map((device) => [device.imei, device])), [all]);
}
