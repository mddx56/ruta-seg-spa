import instance from "./api";
import { AlarmTypeListResponse, AlarmTypeFormValues } from "@/types/alarm-types";

export const getAlarmTypes = async () => {
    const response = await instance.get<AlarmTypeListResponse>("/alarm_types");
    return response.data;
}

export const createAlarmType = async (data: AlarmTypeFormValues) => {
    const response = await instance.post("/alarm_types", data);
    return response.data;
}
