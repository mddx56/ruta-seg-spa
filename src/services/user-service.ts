import api from './api';
import { apiClient } from '@/services/api-client';
import type { UserMeResponse } from '@/types/auth';
import type { Paginated } from '@/types/pagination';
import type { User, UserFormValues } from '@/types/schemas';

export const USER_ROLES = ['user', 'installer'] as const;
export type UserRoleFilter = (typeof USER_ROLES)[number];

export interface UserListParams {
  page?: number;
  perPage?: number;
  search?: string;
  role?: UserRoleFilter;
  blocked?: boolean;
  disabled?: boolean;
  verified?: boolean;
}

export interface SimpleUser {
  id: string;
  name: string;
  username: string;
}

type SelfUpdate = Partial<Pick<UserFormValues, 'name' | 'username' | 'telp_number' | 'email' | 'image_url'>>;

export const userService = {
  async getCurrentUser(): Promise<UserMeResponse> {
    const response = await api.get<UserMeResponse>('/user/me');
    return response.data;
  },

  getUserById: (id: string) => apiClient.get<User>(`/user/${id}`),

  listUsers: ({ page, perPage, search, role, blocked, disabled, verified }: UserListParams = {}) =>
    apiClient.paginated<User>('/user', {
      params: { page, per_page: perPage, search, role, blocked, disabled, verified },
    }),

  getUsers: (page = 1, perPage = 10): Promise<Paginated<User>> => userService.listUsers({ page, perPage }),

  updateMe: (payload: SelfUpdate) => apiClient.put<User>('/user/me', payload),

  changeMyPassword: (payload: { current_password: string; new_password: string }) =>
    apiClient.put<null>('/user/me/password', payload),

  adminResetPassword: (userId: string, payload: { new_password: string }) =>
    apiClient.put<null>(`/user/${userId}/reset-password`, payload),

  setUserBlocked: (userId: string, isBlocked: boolean) =>
    apiClient.patch<null>(`/user/${userId}/block`, { is_blocked: isBlocked }),

  async getSimpleUsers(): Promise<{ status: boolean; message: string; data: SimpleUser[] }> {
    const response = await api.get('/user/simple');
    return response.data;
  },

  createUser: (data: UserFormValues) => apiClient.post<User>('/user', data),

  updateUser: (id: string, data: Partial<UserFormValues>) => apiClient.put<User>(`/user/${id}`, data),

  toggleUserStatus: (id: string) => apiClient.patch<User>(`/user/${id}/status`),
};
