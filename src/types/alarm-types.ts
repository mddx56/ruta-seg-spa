export interface AlarmType {
    id: string;
    code: string;
    name: string;
    description: string;
    severity: string;
  }
  
  export interface AlarmTypeFormValues {
    code: string;
    name: string;
    description?: string;
    severity?: string;
  }
  
  export interface AlarmTypeListResponse {
    data: AlarmType[];
    message: string;
  }
