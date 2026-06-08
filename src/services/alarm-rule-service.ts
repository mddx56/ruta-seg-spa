import instance from "./api";
import { AlarmRuleListResponse, AlarmRuleFormValues } from "@/types/alarm-rules";

export const getAlarmRules = async () => {
    const response = await instance.get<AlarmRuleListResponse>("/alarm_rules");
    return response.data;
}

export const createAlarmRule = async (data: AlarmRuleFormValues) => {
    const response = await instance.post("/alarm_rules", data);
    return response.data;
}
