export interface AlarmRule {
    id: string;
    name: string;
    alarm_type_id: string;
    device_imeis?: string[];
    speed_limit?: number;
    geofence_id?: string;
    time_start?: string;
    time_end?: string;
    days_of_week: number;
    is_active: boolean;
    created_by_id: string;
  }
  
  export interface AlarmRuleFormValues {
    name: string;
    alarm_type_id: string;
    device_imeis?: string[];
    speed_limit?: number;
    geofence_id?: string;
    time_start?: string;
    time_end?: string;
    days_of_week?: number;
    is_active: boolean;
    created_by_id: string;
  }
  
  export interface AlarmRuleListResponse {
    data: AlarmRule[];
    message: string;
  }
