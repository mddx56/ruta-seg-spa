import instance from './api'
import type { AlarmRule, AlarmRuleInput, RuleType } from '@/types/alarm-rules'

interface ApiResponse<T> {
    status: boolean
    message: string
    data: T
}

export const getAlarmRules = async () => {
    const response = await instance.get<ApiResponse<AlarmRule[]>>('/alarm_rules')
    return response.data
}

export const getRuleTypes = async () => {
    const response = await instance.get<ApiResponse<RuleType[]>>('/alarm_rules/types')
    return response.data
}

export const createAlarmRule = async (values: AlarmRuleInput) => {
    const response = await instance.post<ApiResponse<AlarmRule>>('/alarm_rules', values)
    return response.data
}

export const updateAlarmRule = async (id: string, values: AlarmRuleInput) => {
    const response = await instance.put<ApiResponse<AlarmRule>>(`/alarm_rules/${id}`, values)
    return response.data
}

export const toggleAlarmRule = async (id: string) => {
    const response = await instance.patch<ApiResponse<AlarmRule>>(`/alarm_rules/${id}/status`)
    return response.data
}

export const deleteAlarmRule = async (id: string) => {
    const response = await instance.delete<ApiResponse<null>>(`/alarm_rules/${id}`)
    return response.data
}
