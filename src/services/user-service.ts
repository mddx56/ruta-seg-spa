import api from './api';
import { UserMeResponse } from '@/types/auth';
import { UserListResponse, UserFormValues, User } from '@/types/schemas';
import { apiClient } from '@/services/api-client'

export const userService = {
  /**
   * Get current authenticated user information
   */
  async getCurrentUser(): Promise<UserMeResponse> {
    const response = await api.get<UserMeResponse>('/user/me');
    return response.data;
  },

  /**
   * Get user information by ID
   */
  async getUserById(id: string): Promise<User> {
    return await apiClient.get<User>(`/user/${id}`);
  },

  /**
   * Get users list with pagination
   */
  async getUsers(page: number = 1, limit: number = 10): Promise<UserListResponse> {
    const response = await api.get<UserListResponse>(`/user?page=${page}&limit=${limit}`);
    return response.data;
  },

  async updateMe(payload: Partial<Pick<UserFormValues, 'name' | 'username' | 'telp_number' | 'email' | 'image_url'>>) {
    return await apiClient.put<UserMeResponse['data']>('/user/me', payload)
  },

  async changeMyPassword(payload: { current_password: string; new_password: string }) {
    return await apiClient.put<null>('/user/me/password', payload)
  },

  async adminResetPassword(userId: string, payload: { new_password: string }) {
    return await apiClient.put<null>(`/user/${userId}/reset-password`, payload)
  },

  async setUserBlocked(userId: string, isBlocked: boolean) {
    return await apiClient.patch<null>(`/user/${userId}/block`, { is_blocked: Boolean(isBlocked) })
  },

  /**
   * Get simplified users list
   */
  async getSimpleUsers(): Promise<{ status: boolean, message: string, data: { id: string, name: string, username: string }[] }> {
    const response = await api.get('/user/simple');
    return response.data;
  },

  /**
   * Create a new user
   */
  async createUser(data: UserFormValues): Promise<any> {
    const response = await api.post('/user', data);
    return response.data;
  },

  /**
   * Update a user
   */
  async updateUser(id: string, data: Partial<UserFormValues>): Promise<any> {
    const response = await api.put(`user/${id}`, data);
    return response.data;
  },

  /**
   * Change user status (Soft delete / Restore)
   */
  async toggleUserStatus(id: string): Promise<any> {
    const response = await api.patch(`user/${id}/status`);
    return response.data;
  }
};
