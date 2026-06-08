import api from './api';

export interface LogSocket {
  log_id: number;
  payload: string;
  created_at: string;
}

export interface LogSocketResponse {
  data: LogSocket[];
  pagination: {
    page: number;
    per_page: number;
    max_page: number;
    total: number;
  };
}

export interface GetLogSocketsParams {
  date?: string;
  page?: number;
  limit?: number;
}

export const getLogSockets = async (params: GetLogSocketsParams) => {
  const response = await api.get<LogSocketResponse>('/log-socket', { params });
  return response.data;
};
