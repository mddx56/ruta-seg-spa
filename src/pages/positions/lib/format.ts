import type { NumberedPosition } from "@/types/positions";

const BOLIVIA_TIME = new Intl.DateTimeFormat("es-BO", {
    timeZone: "America/La_Paz",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
});

export function formatTime(iso: string) {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? iso : BOLIVIA_TIME.format(date);
}

export const LOW_BATTERY = 20;
export const MID_BATTERY = 50;

export function batteryTone(percent: number) {
    if (percent < LOW_BATTERY) return "text-red-500";
    if (percent < MID_BATTERY) return "text-amber-500";
    return "text-green-600 dark:text-green-400";
}

export function summarize(positions: NumberedPosition[]) {
    const total = positions.length;
    if (total === 0) return null;
    const sum = (pick: (position: NumberedPosition) => number) => positions.reduce((acc, position) => acc + pick(position), 0);

    return {
        total,
        maxSpeed: Math.max(...positions.map((position) => position.speed)),
        averageBattery: Math.round(sum((position) => position.battery) / total),
        averageSatellites: Math.round(sum((position) => position.satellites) / total),
        firstTime: formatTime(positions[0].device_time),
        lastTime: formatTime(positions[total - 1].device_time),
    };
}
